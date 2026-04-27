import { apiHandler, apiSuccess } from '@/lib/api-middleware';
import { d1Query } from '@/lib/d1';

export const runtime = 'nodejs';

/** Alias: GET /api/firm/me/dashboard — uses authenticated org instead of URL param */
export const GET = apiHandler(async (context) => {
  const { firmId } = context.user;

  if (!firmId) {
    return apiSuccess({ checkIns: [], totalRevenue: 0, count: 0 });
  }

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

  return apiSuccess({
    checkIns,
    totalRevenue: revRows[0]?.total ?? 0,
    count: checkIns.length,
  });
}, { requireFirmAuth: true, requireAuthorized: true });
