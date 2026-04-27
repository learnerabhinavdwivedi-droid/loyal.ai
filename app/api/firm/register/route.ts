import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { d1Query } from '@/lib/d1';
import { v4 as uuidv4 } from 'uuid';

export const runtime = 'nodejs';

/** Register or update a Firm's record (called once by Org Admin during onboarding) */
export async function POST(req: NextRequest) {
  const { userId, orgId, orgRole } = await auth();
  if (!userId || !orgId || orgRole !== 'org:admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json() as { name: string; lat: number; lng: number };
  const { name, lat, lng } = body;

  if (!name || lat == null || lng == null) {
    return NextResponse.json({ error: 'name, lat, lng required' }, { status: 400 });
  }

  // Upsert firm
  const { results: existing } = await d1Query<{ id: string }>(
    'SELECT id FROM Firms WHERE clerk_org_id = ? LIMIT 1',
    [orgId]
  );

  if (existing.length) {
    await d1Query(
      'UPDATE Firms SET name = ?, lat = ?, lng = ? WHERE clerk_org_id = ?',
      [name, lat, lng, orgId]
    );
    return NextResponse.json({ success: true, firmId: existing[0].id });
  } else {
    const firmId = uuidv4();
    // 1. Create Firm (Auto-Authorized)
    await d1Query(
      `INSERT INTO Firms (id, name, lat, lng, clerk_org_id, is_authorized) VALUES (?, ?, ?, ?, ?, 1)`,
      [firmId, name, lat, lng, orgId]
    );

    // 2. Provision Default Scheme
    const schemeId = uuidv4();
    await d1Query(
      `INSERT INTO Schemes (id, firm_id, min_spend, streak_goal, reward_desc, version_id, is_active) 
       VALUES (?, ?, 100, 3, 'Get ₹50 Off Next Visit!', 1, 1)`,
      [schemeId, firmId]
    );

    return NextResponse.json({ success: true, firmId, pendingAuthorization: false }, { status: 201 });
  }
}

export async function GET(_req: NextRequest) {
  const { orgId, orgRole } = await auth();
  if (!orgId || orgRole !== 'org:admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const { results } = await d1Query(
    'SELECT id, name, lat, lng, is_authorized FROM Firms WHERE clerk_org_id = ? LIMIT 1',
    [orgId]
  );
  return NextResponse.json({ firm: results[0] ?? null });
}
