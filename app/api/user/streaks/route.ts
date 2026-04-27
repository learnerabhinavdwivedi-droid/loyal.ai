import { apiHandler, apiSuccess } from '@/lib/api-middleware';
import { d1Query } from '@/lib/d1';

export const runtime = 'nodejs';

export const GET = apiHandler(async (context) => {
  const { userId } = context.user;

  const { results } = await d1Query(
    `SELECT s.count, s.scheme_id, s.last_updated,
            sc.streak_goal, sc.reward_desc, sc.min_spend, sc.version_id,
            f.name as firm_name, f.id as firm_id
     FROM User_Streaks s
     JOIN Schemes sc ON s.scheme_id = sc.id
     JOIN Firms f ON s.firm_id = f.id
     WHERE s.customer_id = ?
     ORDER BY s.last_updated DESC`,
    [userId]
  );

  return apiSuccess({ streaks: results });
}, { requireAuth: true });
