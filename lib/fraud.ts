/**
 * Failed Verification Logger
 * Records failed streak verification attempts to the Failed_Verifications table
 * for fraud detection and analytics.
 */

import { d1Query } from './d1';
import { logError } from './logger';
import { v4 as uuidv4 } from 'uuid';

export type FailureReason =
  | 'rate_limit'
  | 'geofence'
  | 'device_hash'
  | 'min_spend'
  | 'duplicate_tx'
  | 'qr_expired'
  | 'firm_not_found'
  | 'scheme_not_found'
  | 'unauthorized';

/**
 * Log a failed verification attempt.
 * Non-blocking — failures in logging are swallowed to avoid
 * impacting the main verification flow.
 */
export async function logFailedVerification(params: {
  customerId: string;
  firmId: string;
  reason: FailureReason;
  ipAddress?: string;
  deviceHash?: string;
}): Promise<void> {
  try {
    await d1Query(
      `INSERT INTO Failed_Verifications (id, customer_id, firm_id, reason, ip_address, device_hash)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        uuidv4(),
        params.customerId,
        params.firmId,
        params.reason,
        params.ipAddress || null,
        params.deviceHash || null,
      ]
    );
  } catch (error) {
    // Don't throw — this is best-effort logging
    logError('Failed to log verification failure', {
      ...params,
      error: (error as Error).message,
    });
  }
}

/**
 * Get recent failed verifications for a firm (for fraud dashboard).
 */
export async function getFailedVerifications(
  firmId: string,
  limit = 50
): Promise<Record<string, unknown>[]> {
  try {
    const result = await d1Query(
      `SELECT * FROM Failed_Verifications
       WHERE firm_id = ?
       ORDER BY timestamp DESC
       LIMIT ?`,
      [firmId, limit]
    );
    return result.results || [];
  } catch (error) {
    logError('Failed to get verification failures', { firmId });
    return [];
  }
}
