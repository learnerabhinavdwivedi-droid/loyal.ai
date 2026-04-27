/**
 * Rewards Management API
 * GET /api/rewards - List my rewards
 * POST /api/rewards/redeem - Customer redeems reward with code
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import {
  getCustomerRewards,
  redeemReward,
} from '@/lib/rewards';
import { logError } from '@/lib/logger';

/**
 * GET /api/rewards
 * List all rewards for current user
 */
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const rewards = await getCustomerRewards(userId);
    return NextResponse.json(rewards);
  } catch (error) {
    logError(error as Error);
    return NextResponse.json({ error: 'Failed to fetch rewards' }, { status: 500 });
  }
}

/**
 * POST /api/rewards/redeem
 * Customer redeems a reward using code
 */
export async function POST(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = (await req.json()) as { code?: string };
    const { code } = body;

    if (!code || typeof code !== 'string') {
      return NextResponse.json(
        { error: 'Redemption code is required' },
        { status: 400 }
      );
    }

    const reward = await redeemReward(code, userId);
    return NextResponse.json(reward);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    logError(error as Error);
    
    if (message.includes('Invalid') || message.includes('expired')) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    if (message.includes('Not authorized')) {
      return NextResponse.json({ error: message }, { status: 403 });
    }

    return NextResponse.json({ error: 'Failed to redeem reward' }, { status: 500 });
  }
}
