/**
 * CSRF Token Provider
 * 
 * Server action that generates a CSRF token and sets it as an HttpOnly cookie.
 * Client components call this on mount, then include the token in POST headers.
 */

'use server';

import { generateCsrfToken, setCsrfCookie } from '@/lib/security';

/**
 * Generate a CSRF token, store it in an HttpOnly cookie,
 * and return it to the client for use in request headers.
 */
export async function getCsrfToken(): Promise<string> {
  const token = generateCsrfToken();
  await setCsrfCookie(token);
  return token;
}
