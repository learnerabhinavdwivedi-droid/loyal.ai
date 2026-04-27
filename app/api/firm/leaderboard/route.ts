import { apiHandler, apiSuccess } from '@/lib/api-middleware';
import { d1Query } from '@/lib/d1';

export const runtime = 'nodejs';

export const GET = apiHandler(async (context) => {
  const { firmId } = context.user;

  if (!firmId) {
    return apiSuccess({ leaderboard: [] });
  }

  // Aggregate the total streaks across all schemes for each customer in this firm
  const { results } = await d1Query<{
    customer_id: string;
    total_streaks: number;
    latest_activity: string;
  }>(
    `
    SELECT 
      customer_id, 
      SUM(count) as total_streaks, 
      MAX(last_updated) as latest_activity 
    FROM User_Streaks 
    WHERE firm_id = ? 
    GROUP BY customer_id 
    ORDER BY total_streaks DESC 
    LIMIT 20
    `,
    [firmId]
  );

  // Normally we'd use clerkClient.users.getUserList({ userId: results.map(r => r.customer_id) })
  // to hydrate the real names/emails. However, we'll return the masked IDs for the prototype speed.
  const leaderboard = results.map((r, index) => ({
    rank: index + 1,
    customerId: r.customer_id,
    totalStreaks: Number(r.total_streaks) || 0,
    latestActivity: r.latest_activity,
  }));

  return apiSuccess({ leaderboard });
}, { requireFirmAuth: true });
