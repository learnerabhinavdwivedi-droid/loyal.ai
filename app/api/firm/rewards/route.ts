/**
 * Firm Rewards Management API
 * GET  - List pending/all rewards for the firm
 * POST - Approve a pending reward
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { d1Query } from '@/lib/d1';
import { approveReward, getFirmPendingApprovals } from '@/lib/rewards';
import { logError } from '@/lib/logger';
import { isValidUUID } from '@/lib/security';

export const runtime = 'nodejs';

/**
 * GET /api/firm/rewards
 * List rewards for the authenticated firm (filtered by status)
 */
export async function GET(req: NextRequest) {
  try {
    const { userId, orgId, orgRole } = await auth();
    if (!userId || !orgId || orgRole !== 'org:admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Get firm ID from org
    const { results: firms } = await d1Query<{ id: string }>(
      'SELECT id FROM Firms WHERE clerk_org_id = ? LIMIT 1',
      [orgId]
    );
    if (!firms.length) {
      return NextResponse.json({ error: 'Firm not found' }, { status: 404 });
    }
    const firmId = firms[0].id;

    const status = req.nextUrl.searchParams.get('status');

    if (status === 'pending') {
      const rewards = await getFirmPendingApprovals(firmId);
      return NextResponse.json({ rewards });
    }

    // All rewards for this firm
    const { results: rewards } = await d1Query(
      `SELECT r.*, s.reward_desc, rc.code
       FROM Rewards r
       LEFT JOIN Schemes s ON r.scheme_id = s.id
       LEFT JOIN Redemption_Codes rc ON r.id = rc.reward_id
       WHERE r.firm_id = ?
       ORDER BY r.issued_at DESC
       LIMIT 100`,
      [firmId]
    );

    return NextResponse.json({ rewards });
  } catch (error) {
    logError(error as Error);
    return NextResponse.json({ error: 'Failed to fetch rewards' }, { status: 500 });
  }
}

/**
 * POST /api/firm/rewards
 * Approve a pending reward
 * Body: { rewardId: string }
 */
export async function POST(req: NextRequest) {
  try {
    const { userId, orgId, orgRole } = await auth();
    if (!userId || !orgId || orgRole !== 'org:admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json() as { rewardId?: string };
    const { rewardId } = body;

    if (!rewardId || !isValidUUID(rewardId)) {
      return NextResponse.json({ error: 'Valid rewardId required' }, { status: 400 });
    }

    // Get firm ID
    const { results: firms } = await d1Query<{ id: string }>(
      'SELECT id FROM Firms WHERE clerk_org_id = ? LIMIT 1',
      [orgId]
    );
    if (!firms.length) {
      return NextResponse.json({ error: 'Firm not found' }, { status: 404 });
    }

    await approveReward(rewardId, firms[0].id);
    return NextResponse.json({ success: true, message: 'Reward approved' });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError(error as Error);

    if (message.includes('not found') || message.includes('not belong')) {
      return NextResponse.json({ error: message }, { status: 404 });
    }

    return NextResponse.json({ error: 'Failed to approve reward' }, { status: 500 });
  }
}
