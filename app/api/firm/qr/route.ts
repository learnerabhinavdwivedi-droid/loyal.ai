import { apiHandler, apiError, apiSuccess } from '@/lib/api-middleware';
import { generateQrToken } from '@/lib/security';

export const runtime = 'nodejs';

export const POST = apiHandler(async (context) => {
  const { schemeId } = context.body as { schemeId?: string };
  const { firmId } = context.user;

  if (!schemeId) {
    return apiError('schemeId required', 400);
  }

  if (!firmId) {
    return apiError('Firm not found. Register first.', 404);
  }

  const token = await generateQrToken(firmId, schemeId);
  return apiSuccess({ token, isStatic: true });
}, {
  method: 'POST',
  requireFirmAuth: true,
  requireAuthorized: true,
});
