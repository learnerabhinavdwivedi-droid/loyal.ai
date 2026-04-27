import { apiHandler, apiError, apiSuccess } from '@/lib/api-middleware';
import { d1Query } from '@/lib/d1';
import { v4 as uuidv4 } from 'uuid';

export const runtime = 'nodejs';

// GET: list schemes for admin's org
export const GET = apiHandler(async (context) => {
  const { firmId } = context.user;
  
  if (!firmId) {
    return apiSuccess({ schemes: [] });
  }

  const { results: schemes } = await d1Query(
    'SELECT * FROM Schemes WHERE firm_id = ? ORDER BY version_id DESC',
    [firmId]
  );
  return apiSuccess({ schemes });
}, { requireFirmAuth: true });

// POST: create new scheme version (never overwrites existing)
export const POST = apiHandler(async (context) => {
  const { firmId } = context.user;
  const { minSpend, streakGoal, rewardDesc } = context.body as {
    minSpend?: number;
    streakGoal?: number;
    rewardDesc?: string;
  };

  if (!minSpend || !streakGoal || !rewardDesc) {
    return apiError('Missing fields', 400);
  }

  if (!firmId) {
    return apiError('Firm not found. Register first.', 404);
  }

  // Get latest version number
  const { results: vRows } = await d1Query<{ max_v: number }>(
    'SELECT MAX(version_id) as max_v FROM Schemes WHERE firm_id = ?',
    [firmId]
  );
  const nextVersion = (vRows[0]?.max_v ?? 0) + 1;

  // Deactivate old versions
  await d1Query('UPDATE Schemes SET is_active = 0 WHERE firm_id = ?', [firmId]);

  // Insert new version
  const schemeId = uuidv4();
  await d1Query(
    `INSERT INTO Schemes (id, firm_id, version_id, min_spend, streak_goal, reward_desc, is_active)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [schemeId, firmId, nextVersion, minSpend, streakGoal, rewardDesc]
  );

  return apiSuccess({ success: true, schemeId, version: nextVersion }, 201);
}, { requireFirmAuth: true, requireAuthorized: true, method: 'POST' });
