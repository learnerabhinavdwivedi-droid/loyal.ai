/**
 * Admin Firm Management API
 * GET /api/admin/firms - List all firms with authorization status
 * POST /api/admin/firms/:id/approve - Approve pending firm
 * POST /api/admin/firms/:id/reject - Reject pending firm
 */

import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { d1Query } from '@/lib/d1';
import { logError } from '@/lib/logger';
import { isValidUUID } from '@/lib/security';

// Simple admin check - in production, use role-based access control
async function requireAdminAuth() {
  const { userId, orgRole } = await auth();
  if (!userId || orgRole !== 'org:admin') {
    throw new Error('Unauthorized: admin only');
  }
  return userId;
}

interface FirmWithStatus {
  id: string;
  name: string;
  lat: number;
  lng: number;
  clerkOrgId: string;
  isAuthorized: boolean;
  createdAt: string;
}

/**
 * GET /api/admin/firms
 * List all firms with their authorization status
 */
export async function GET(req: NextRequest) {
  try {
    await requireAdminAuth();

    const { results } = await d1Query<Record<string, unknown>>(
      `SELECT id, name, lat, lng, clerk_org_id, is_authorized, created_at 
       FROM Firms 
       ORDER BY created_at DESC`
    );

    const firms: FirmWithStatus[] = (results || []).map((row) => ({
      id: row.id as string,
      name: row.name as string,
      lat: row.lat as number,
      lng: row.lng as number,
      clerkOrgId: row.clerk_org_id as string,
      isAuthorized: (row.is_authorized as number) === 1,
      createdAt: row.created_at as string,
    }));

    return NextResponse.json(firms);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    if (message.includes('Unauthorized')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    logError(error as Error);
    return NextResponse.json({ error: 'Failed to fetch firms' }, { status: 500 });
  }
}

/**
 * POST /api/admin/firms/:id/approve
 */
export async function approvePOST(
  req: NextRequest,
  props: { params: { id: string } }
) {
  const { id } = await props.params;

  try {
    await requireAdminAuth();

    if (!isValidUUID(id)) {
      return NextResponse.json({ error: 'Invalid firm ID' }, { status: 400 });
    }

    const result = await d1Query(
      `UPDATE Firms SET is_authorized = 1 WHERE id = ?`,
      [id]
    );

    if (result.meta.rows_written === 0) {
      return NextResponse.json({ error: 'Firm not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Firm approved',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    if (message.includes('Unauthorized')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    logError(error as Error, { action: 'approve_firm', firmId: id });
    return NextResponse.json({ error: 'Failed to approve firm' }, { status: 500 });
  }
}

/**
 * POST /api/admin/firms/:id/reject
 */
export async function rejectPOST(
  req: NextRequest,
  props: { params: { id: string } }
) {
  const { id } = await props.params;

  try {
    await requireAdminAuth();

    if (!isValidUUID(id)) {
      return NextResponse.json({ error: 'Invalid firm ID' }, { status: 400 });
    }

    // Delete rejected firm (optional - can also set a 'rejected' flag instead)
    const result = await d1Query(
      `DELETE FROM Firms WHERE id = ? AND is_authorized = 0`,
      [id]
    );

    if (result.meta.rows_written === 0) {
      return NextResponse.json(
        { error: 'Firm not found or already authorized' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Firm rejected',
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    if (message.includes('Unauthorized')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    logError(error as Error, { action: 'reject_firm', firmId: id });
    return NextResponse.json({ error: 'Failed to reject firm' }, { status: 500 });
  }
}
