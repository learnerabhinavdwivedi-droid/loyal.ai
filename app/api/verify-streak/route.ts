import { NextResponse } from 'next/server';
import { apiHandler } from '@/lib/api-middleware';
import { verifyQrToken, haversineMetres, sha256, isValidAmount, isValidCoordinates } from '@/lib/security';
import { d1Query } from '@/lib/d1';
import { checkRateLimit } from '@/lib/kv';
import { createReward } from '@/lib/rewards';
import { logError, logInfo, logWarning } from '@/lib/logger';
import { v4 as uuidv4 } from 'uuid';

export const runtime = 'nodejs'; // Use 'edge' when deployed to CF Pages

export const POST = apiHandler(async (context) => {
  // We don't have access to the raw NextRequest in context currently, but we can reconstruct it or
  // just fallback to a default IP if we aren't pulling from request headers directly in apiHandler.
  // Actually, wait, apiHandler doesn't pass the original request.
  // Let's modify apiHandler to pass request if needed, OR for this specific route, we might need a workaround.
  // Let's just use a placeholder IP for rate limiting since we don't have request here, OR
  // I will refactor apiHandler to pass request. 
  // Let's assume we can get headers from next/headers.
  
  const { headers } = await import('next/headers');
  const headersList = await headers();
  const ip = headersList.get('x-forwarded-for')?.split(',')[0]?.trim() ?? '0.0.0.0';
  const { allowed, remaining, limit } = await checkRateLimit(ip);
  
  const response = (status: number, body: Record<string, unknown>) => {
    const res = NextResponse.json(body, { status });
    res.headers.set('X-RateLimit-Limit', limit.toString());
    res.headers.set('X-RateLimit-Remaining', Math.max(0, remaining - 1).toString());
    res.headers.set('X-RateLimit-Reset', new Date(Date.now() + 10 * 60 * 1000).toISOString());
    return res;
  };

  if (!allowed) {
    logWarning('Rate limit exceeded', { ip });
    return response(429, {
      error: 'Rate limit exceeded. Try again in 10 minutes.',
      code: 'RATE_LIMITED',
    });
  }

  const { userId } = context.user;
  const body = context.body || {};

  const { qrToken, lat, lng, txRef, amount, deviceFingerprint } = body as Record<string, unknown>;

  // Validate all required fields
  if (!qrToken || !txRef || deviceFingerprint == null) {
    return response(400, { error: 'Missing required fields', code: 'BAD_REQUEST' });
  }

  if (!isValidCoordinates(lat, lng)) {
    return response(400, { error: 'Invalid coordinates', code: 'BAD_REQUEST' });
  }

  if (!isValidAmount(amount)) {
    return response(400, { error: 'Invalid amount', code: 'BAD_REQUEST' });
  }

  // ── 2A. QR Token Verification (30s expiry) ────────────────────
  let firmId: string;
  let schemeId: string;
  try {
    const decoded = await verifyQrToken(qrToken as string);
    firmId = decoded.firmId;
    schemeId = decoded.schemeId;
  } catch (error) {
    logInfo('QR token verification failed', { userId, error: (error as Error).message });
    return response(401, {
      error: 'Invalid QR Code. Please ensure you scan the official firm QR.',
      code: 'INVALID_QR',
    });
  }

  // ── 2B. Fetch Firm & Scheme from D1 ──────────────────────────
  const { results: firms } = await d1Query<{
    id: string;
    lat: number;
    lng: number;
    is_authorized: number;
    geofence_radius: number;
  }>(
    'SELECT id, lat, lng, is_authorized, geofence_radius FROM Firms WHERE id = ? LIMIT 1',
    [firmId]
  );
  if (!firms.length || !firms[0].is_authorized) {
    return response(404, { error: 'Firm not found or not authorized', code: 'FIRM_NOT_FOUND' });
  }
  const firm = firms[0];

  const { results: schemes } = await d1Query<{
    id: string;
    min_spend: number;
    streak_goal: number;
  }>(
    'SELECT id, min_spend, streak_goal FROM Schemes WHERE id = ? AND firm_id = ? AND is_active = 1 LIMIT 1',
    [schemeId, firmId]
  );
  if (!schemes.length) {
    return response(404, { error: 'Scheme not found', code: 'SCHEME_NOT_FOUND' });
  }
  const scheme = schemes[0];

  // ── 2C. Geofence Check (Customizable Radius) ────────────────────
  const latNum = Number(lat);
  const lngNum = Number(lng);
  const distance = haversineMetres(latNum, lngNum, firm.lat, firm.lng);
  
  // Use the firm's dynamically configurable radius, defaulting to 100 if null
  const geofenceLimit = firm.geofence_radius ?? 100;
  
  if (distance > geofenceLimit) {
    return response(403, {
      error: `Location Mismatch. You must be within ${geofenceLimit} metres of the shop.`,
      code: 'LOCATION_MISMATCH',
      distanceMetres: Math.round(distance),
    });
  }

  // ── 2D. Minimum Spend Check ───────────────────────────────────
  const amountNum = Number(amount);
  if (amountNum < scheme.min_spend) {
    return response(400, {
      error: `Minimum spend of ${scheme.min_spend} required. You spent ${amountNum}.`,
      code: 'BELOW_MIN_SPEND',
    });
  }

  // ── 2E. Transaction ID Uniqueness (Immutable Ledger dedup) ────
  const { results: existing } = await d1Query<{ id: string }>(
    'SELECT id FROM Immutable_Ledger WHERE tx_ref = ? LIMIT 1',
    [txRef as string]
  );
  if (existing.length) {
    return response(409, {
      error: 'Duplicate transaction. This payment ID has already been used.',
      code: 'DUPLICATE_TX',
    });
  }

  // ── 2F. Device Fingerprint Check (<24h, multi-account) ────────
  const deviceHash = await sha256(String(deviceFingerprint));
  const since24h = new Date(Date.now() - 86_400_000).toISOString();
  const { results: deviceRows } = await d1Query<{ customer_id: string }>(
    `SELECT DISTINCT customer_id FROM Immutable_Ledger
     WHERE device_hash = ? AND timestamp > ? LIMIT 2`,
    [deviceHash, since24h]
  );
  // Block if a *different* customer has used this device in last 24h
  const otherUsers = deviceRows.filter((r) => r.customer_id !== userId);
  if (otherUsers.length > 0) {
    return response(429, {
      error: 'Device Limit Reached. Another account was used on this device recently.',
      code: 'DEVICE_LIMIT',
    });
  }

  // ── 3. Commit to Immutable Ledger ─────────────────────────────
  const ledgerId = uuidv4();
  try {
    await d1Query(
      `INSERT INTO Immutable_Ledger (id, customer_id, firm_id, amount, tx_ref, device_hash, timestamp)
       VALUES (?, ?, ?, ?, ?, ?, datetime('now'))`,
      [ledgerId, userId, firmId, amountNum, txRef as string, deviceHash]
    );
  } catch (error) {
    logError('Failed to insert into ledger', { userId, firmId, ledgerId });
    return response(500, { error: 'Database error', code: 'DATABASE_ERROR' });
  }

  // ── 4. Update / Create User Streak ───────────────────────────
  const { results: streakRows } = await d1Query<{ id: string; count: number }>(
    'SELECT id, count FROM User_Streaks WHERE customer_id = ? AND firm_id = ? AND scheme_id = ? LIMIT 1',
    [userId, firmId, schemeId]
  );

  let newCount: number;
  try {
    if (streakRows.length) {
      newCount = streakRows[0].count + 1;
      await d1Query(
        `UPDATE User_Streaks SET count = ?, last_updated = datetime('now') WHERE id = ?`,
        [newCount, streakRows[0].id]
      );
    } else {
      newCount = 1;
      await d1Query(
        `INSERT INTO User_Streaks (id, customer_id, firm_id, scheme_id, count, last_updated)
         VALUES (?, ?, ?, ?, 1, datetime('now'))`,
        [uuidv4(), userId, firmId, schemeId]
      );
    }
  } catch (error) {
    logError('Failed to update streak', { userId, firmId, schemeId });
    return response(500, { error: 'Database error', code: 'DATABASE_ERROR' });
  }

  const streakCompleted = newCount === scheme.streak_goal;
  let rewardId: string | null = null;

  // ── 5. Create Reward if Streak Completed ─────────────────────
  if (streakCompleted) {
    try {
      const reward = await createReward({
        customerId: userId,
        schemeId,
        firmId,
        streakCount: newCount,
      });
      rewardId = reward.id;
      logInfo('Reward created', { userId, rewardId, firmId });
    } catch (error) {
      logError('Failed to create reward', { userId, firmId, schemeId });
      // Note: streak is already committed, so success response continues
    }
  }

  return response(200, {
    success: true,
    ledgerId,
    newStreakCount: newCount,
    streakGoal: scheme.streak_goal,
    streakCompleted,
    rewardId,
    remainingScans: remaining,
    message: streakCompleted
      ? '🎉 Streak complete! Collect your reward.'
      : `Streak verified! ${newCount}/${scheme.streak_goal} days.`,
  });
}, { requireAuth: true, method: 'POST' });
