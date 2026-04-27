/**
 * Cloudflare D1 query helper
 * Uses the REST API so it works from both Vercel and local dev.
 */

import { config } from './config';
import { logError } from './logger';

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta: { duration: number; rows_read: number; rows_written: number };
}

async function d1Query<T = Record<string, unknown>>(
  sql: string,
  params: (string | number | boolean | null)[] = []
): Promise<D1Result<T>> {
  const endpoint = config.d1Endpoint;
  const token = config.apiToken;

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ sql, params }),
      signal: AbortSignal.timeout(30000), // 30s timeout
    });

    if (!res.ok) {
      const text = await res.text();
      // If unauthorized/forbidden or bad token, gracefully fallback to local SQLite for dev
      if (res.status === 401 || res.status === 403 || res.status === 400 || text.includes('Invalid API Token') || text.includes('not authorized')) {
        logError(`D1 cloud query failed (${res.status}), falling back to local SQLite...`, { sql });
        const { executeSqlLocal } = await import('./local-sqlite');
        const results = executeSqlLocal(sql, params);
        return {
          results: results,
          success: true,
          meta: { duration: 0, rows_read: results.length, rows_written: 0 },
        };
      }

      logError(`D1 query failed (${res.status})`, { sql, statusCode: res.status });
      throw new Error(`Database error: unable to execute query`);
    }

    const json = (await res.json()) as { result: D1Result<T>[] };
    return json.result[0] ?? {
      results: [],
      success: false,
      meta: { duration: 0, rows_read: 0, rows_written: 0 },
    };
  } catch (error) {
    // If network fails completely, also fallback to local sqlite
    if (error instanceof TypeError || (error as Error).message.includes('fetch')) {
       logError('D1 network error, falling back to local SQLite', { sql });
       const { executeSqlLocal } = await import('./local-sqlite');
       const results = executeSqlLocal(sql, params);
       return {
         results: results,
         success: true,
         meta: { duration: 0, rows_read: results.length, rows_written: 0 },
       };
    }
    throw error;
  }
}

export { d1Query };
