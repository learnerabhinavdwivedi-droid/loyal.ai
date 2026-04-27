import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { d1Query } from '@/lib/d1';
import { v4 as uuidv4 } from 'uuid';

export const runtime = 'nodejs';

// Fetch Firm Profile
export async function GET(req: NextRequest) {
  const { userId, orgId, orgRole } = await auth();
  if (!userId || !orgId || orgRole !== 'org:admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { results } = await d1Query(
    'SELECT id, name, lat, lng, geofence_radius FROM Firms WHERE clerk_org_id = ? LIMIT 1',
    [orgId]
  );
  
  if (!results.length) {
    return NextResponse.json({ 
      firm: null, 
      message: 'Firm profile not found. Please resave your profile.' 
    });
  }

  return NextResponse.json({ firm: results[0] });
}

// Upsert Firm Profile
export async function POST(req: NextRequest) {
  const { userId, orgId, orgRole } = await auth();
  if (!userId || !orgId || orgRole !== 'org:admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await req.json() as { name: string; lat: number; lng: number; geofence_radius: number };
  const { name, lat, lng, geofence_radius } = body;

  if (!name || lat == null || lng == null) {
    return NextResponse.json({ error: 'Name and Coordinates are required' }, { status: 400 });
  }

  const radius = geofence_radius ?? 100;

  const { results: existing } = await d1Query<{ id: string }>(
    'SELECT id FROM Firms WHERE clerk_org_id = ? LIMIT 1',
    [orgId]
  );

  if (existing.length) {
    await d1Query(
      'UPDATE Firms SET name = ?, lat = ?, lng = ?, geofence_radius = ? WHERE clerk_org_id = ?',
      [name, lat, lng, radius, orgId]
    );
    return NextResponse.json({ success: true, message: 'Profile Updated!' });
  } else {
    // Rescue missing database profile
    const firmId = uuidv4();
    await d1Query(
      `INSERT INTO Firms (id, name, lat, lng, clerk_org_id, is_authorized, geofence_radius) VALUES (?, ?, ?, ?, ?, 1, ?)`,
      [firmId, name, lat, lng, orgId, radius]
    );
    return NextResponse.json({ success: true, message: 'Profile Created successfully!' }, { status: 201 });
  }
}
