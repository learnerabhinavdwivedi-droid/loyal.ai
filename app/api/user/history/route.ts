import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { d1Query } from '@/lib/d1';

export const runtime = 'nodejs';

export async function GET(_req: NextRequest) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { results } = await d1Query(
    `SELECT id, firm_id, amount, tx_ref, timestamp
     FROM Immutable_Ledger
     WHERE customer_id = ?
     ORDER BY timestamp DESC
     LIMIT 100`,
    [userId]
  );

  return NextResponse.json({ transactions: results });
}
