import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { d1Query } from '@/lib/d1';

export const runtime = 'nodejs';

/**
 * GET: Fetch all active schemes (Offers) from all authorized Firms
 */
export async function GET(req: NextRequest) {
  try {
    const { userId } = await auth();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { results } = await d1Query(
      `SELECT 
        Schemes.id as scheme_id,
        Schemes.reward_desc,
        Schemes.min_spend,
        Schemes.streak_goal,
        Firms.id as firm_id,
        Firms.name as firm_name,
        Firms.lat,
        Firms.lng,
        Firms.geofence_radius
       FROM Schemes
       INNER JOIN Firms ON Schemes.firm_id = Firms.id
       WHERE Schemes.is_active = 1 AND Firms.is_authorized = 1
       ORDER BY Schemes.created_at DESC
       LIMIT 50`
    );

    return NextResponse.json({ offers: results });
  } catch (error) {
    console.error('Offers fetch error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
