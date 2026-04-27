/**
 * Rewards & Redemption System
 * Handles streak completion rewards, redemption codes, and tracking
 */

import { d1Query } from './d1';
import { logError } from './logger';

export interface Reward {
  id: string;
  customerId: string;
  schemeId: string;
  firmId: string;
  streakCount: number;
  status: 'pending' | 'approved' | 'redeemed' | 'expired';
  issuedAt: string;
  redeemedAt: string | null;
  expiresAt: string;
  code?: string; // Redemption code for customer
}

/**
 * Create reward when streak is completed
 */
export async function createReward(params: {
  customerId: string;
  schemeId: string;
  firmId: string;
  streakCount: number;
}): Promise<Reward> {
  const rewardId = crypto.randomUUID();
  const code = generateRedemptionCode();

  try {
    await d1Query(
      `INSERT INTO Rewards (id, customer_id, scheme_id, firm_id, streak_count, status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [rewardId, params.customerId, params.schemeId, params.firmId, params.streakCount]
    );

    // Create redemption code
    await d1Query(
      `INSERT INTO Redemption_Codes (id, reward_id, code)
       VALUES (?, ?, ?)`,
      [crypto.randomUUID(), rewardId, code]
    );

    return {
      id: rewardId,
      customerId: params.customerId,
      schemeId: params.schemeId,
      firmId: params.firmId,
      streakCount: params.streakCount,
      status: 'pending',
      issuedAt: new Date().toISOString(),
      redeemedAt: null,
      expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      code,
    };
  } catch (error) {
    logError('Failed to create reward', params);
    throw error;
  }
}

/**
 * Get rewards for a customer
 */
export async function getCustomerRewards(
  customerId: string,
  status?: string
): Promise<Reward[]> {
  try {
    let query = `SELECT * FROM Rewards WHERE customer_id = ?`;
    const params: (string | undefined)[] = [customerId];

    if (status) {
      query += ` AND status = ?`;
      params.push(status);
    }

    query += ` ORDER BY issued_at DESC`;

    const result = await d1Query<Record<string, unknown>>(query, params as string[]);

    return (result.results || []).map((row) => ({
      id: row.id as string,
      customerId: row.customer_id as string,
      schemeId: row.scheme_id as string,
      firmId: row.firm_id as string,
      streakCount: row.streak_count as number,
      status: row.status as 'pending' | 'approved' | 'redeemed' | 'expired',
      issuedAt: row.issued_at as string,
      redeemedAt: (row.redeemed_at as string) || null,
      expiresAt: row.expires_at as string,
    }));
  } catch (error) {
    logError('Failed to get customer rewards', { customerId });
    throw error;
  }
}

/**
 * Get reward by ID (with code)
 */
export async function getRewardById(rewardId: string): Promise<Reward | null> {
  try {
    const result = await d1Query<Record<string, unknown>>(
      `SELECT r.*, rc.code 
       FROM Rewards r
       LEFT JOIN Redemption_Codes rc ON r.id = rc.reward_id
       WHERE r.id = ?`,
      [rewardId]
    );

    if (!result.results || !result.results[0]) {
      return null;
    }

    const row = result.results[0];
    return {
      id: row.id as string,
      customerId: row.customer_id as string,
      schemeId: row.scheme_id as string,
      firmId: row.firm_id as string,
      streakCount: row.streak_count as number,
      status: row.status as 'pending' | 'approved' | 'redeemed' | 'expired',
      issuedAt: row.issued_at as string,
      redeemedAt: (row.redeemed_at as string) || null,
      expiresAt: row.expires_at as string,
      code: (row.code as string) || undefined,
    };
  } catch (error) {
    logError('Failed to get reward', { rewardId });
    throw error;
  }
}

/**
 * Approve reward (firm admin action)
 */
export async function approveReward(rewardId: string, firmId: string): Promise<void> {
  try {
    // Verify reward belongs to this firm
    const reward = await getRewardById(rewardId);
    if (!reward || reward.firmId !== firmId) {
      throw new Error('Reward not found or does not belong to this firm');
    }

    await d1Query(
      `UPDATE Rewards SET status = 'approved' WHERE id = ? AND firm_id = ?`,
      [rewardId, firmId]
    );
  } catch (error) {
    logError('Failed to approve reward', { rewardId, firmId });
    throw error;
  }
}

/**
 * Redeem reward using code
 */
export async function redeemReward(code: string, customerId: string): Promise<Reward> {
  try {
    // Get reward ID from code
    const codeResult = await d1Query<{ reward_id: string }>(
      `SELECT reward_id FROM Redemption_Codes WHERE code = ? AND used = 0`,
      [code]
    );

    if (!codeResult.results || !codeResult.results[0]) {
      throw new Error('Invalid or already-used redemption code');
    }

    const rewardId = codeResult.results[0].reward_id;
    const reward = await getRewardById(rewardId);

    if (!reward) {
      throw new Error('Reward not found');
    }

    if (reward.customerId !== customerId) {
      throw new Error('Not authorized to redeem this reward');
    }

    if (reward.status !== 'approved') {
      throw new Error('Reward is not approved for redemption');
    }

    if (new Date(reward.expiresAt) < new Date()) {
      throw new Error('Reward has expired');
    }

    // Mark as redeemed
    await d1Query(
      `UPDATE Rewards SET status = 'redeemed', redeemed_at = datetime('now')
       WHERE id = ?`,
      [rewardId]
    );

    // Mark code as used
    await d1Query(
      `UPDATE Redemption_Codes SET used = 1, used_at = datetime('now')
       WHERE code = ?`,
      [code]
    );

    return {
      ...reward,
      status: 'redeemed',
      redeemedAt: new Date().toISOString(),
    };
  } catch (error) {
    logError('Failed to redeem reward', { code, customerId });
    throw error;
  }
}

/**
 * Generate unique redemption code
 */
function generateRedemptionCode(): string {
  // Format: LOYALTY-XXXXX-XXXXX (32 alphanumeric)
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = 'LOYALTY-';

  for (let i = 0; i < 10; i++) {
    if (i === 5) code += '-';
    code += chars[Math.floor(Math.random() * chars.length)];
  }

  return code;
}

/**
 * Get firm's pending approvals
 */
export async function getFirmPendingApprovals(firmId: string): Promise<Reward[]> {
  try {
    const result = await d1Query<Record<string, unknown>>(
      `SELECT r.* FROM Rewards r
       WHERE r.firm_id = ? AND r.status = 'pending'
       ORDER BY r.issued_at DESC`,
      [firmId]
    );

    return (result.results || []).map((row) => ({
      id: row.id as string,
      customerId: row.customer_id as string,
      schemeId: row.scheme_id as string,
      firmId: row.firm_id as string,
      streakCount: row.streak_count as number,
      status: 'pending' as const,
      issuedAt: row.issued_at as string,
      redeemedAt: null,
      expiresAt: row.expires_at as string,
    }));
  } catch (error) {
    logError('Failed to get pending approvals', { firmId });
    throw error;
  }
}

/**
 * Auto-approve rewards after time period (optional automation)
 */
export async function autoApproveExpiredRewards(hoursOld: number = 24): Promise<number> {
  try {
    const result = await d1Query(
      `UPDATE Rewards 
       SET status = 'approved'
       WHERE status = 'pending' 
       AND issued_at < datetime('now', '-' || ? || ' hours')`,
      [hoursOld.toString()]
    );

    return result.meta.rows_written;
  } catch (error) {
    logError('Failed to auto-approve rewards', { hoursOld });
    throw error;
  }
}
