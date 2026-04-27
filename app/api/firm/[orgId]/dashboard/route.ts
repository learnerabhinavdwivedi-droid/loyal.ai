import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { d1Query } from '@/lib/d1';

export const runtime = 'nodejs';

export async function GET(_req: NextRequest, context: { params: Promise<{ orgId: string }> }) {
  const { orgId: paramOrgId } = await context.params;
  const { orgId, orgRole } = await auth();

  if (!orgId || orgRole !== 'org:admin' || orgId !== paramOrgId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { results: firms } = await d1Query<{ id: string }>(
    'SELECT id FROM Firms WHERE clerk_org_id = ? LIMIT 1',
    [orgId]
  );
  if (!firms.length) return NextResponse.json({ checkIns: [], totalRevenue: 0 });

  const firmId = firms[0].id;

  const { results: checkIns } = await d1Query(
    `SELECT id, customer_id, amount, tx_ref, timestamp
     FROM Immutable_Ledger WHERE firm_id = ?
     ORDER BY timestamp DESC LIMIT 50`,
    [firmId]
  );

  const { results: revRows } = await d1Query<{ total: number }>(
    'SELECT SUM(amount) as total FROM Immutable_Ledger WHERE firm_id = ?',
    [firmId]
  );

  return NextResponse.json({
    checkIns,
    totalRevenue: revRows[0]?.total ?? 0,
    count: checkIns.length,
  });
}
