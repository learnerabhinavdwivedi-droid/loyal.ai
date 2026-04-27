/**
 * Centralized API Middleware
 * Handles auth, org verification, CSRF, and error responses
 */

import { auth } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { d1Query } from './d1';
import { getCsrfTokenFromCookie, verifyCsrfToken, isValidUUID } from './security';
import { logError } from './logger';

export interface ApiUser {
  userId: string;
  orgId: string | null;
  orgRole: string | null;
  firmId?: string | null;
}

export interface ApiContext {
  user: ApiUser;
  method: string;
  body?: Record<string, unknown>;
}

/**
 * Standard API error response
 */
export function apiError(message: string, status: number = 400) {
  return NextResponse.json({ error: message }, { status });
}

/**
 * Standard API success response
 */
export function apiSuccess<T>(data: T, status: number = 200) {
  return NextResponse.json(data, { status });
}

/**
 * Authenticate API request (ensure user is logged in)
 */
export async function requireAuth(): Promise<ApiUser> {
  const { userId, orgId, orgRole } = await auth();

  if (!userId) {
    throw new Error('Unauthorized: not logged in');
  }

  return {
    userId,
    orgId: orgId || null,
    orgRole: orgRole || null,
  };
}

/**
 * Authenticate and require organization (for firm endpoints)
 * Automatically fetches the corresponding internal firmId
 */
export async function requireFirmAuth(): Promise<ApiUser> {
  const user = await requireAuth();

  if (!user.orgId) {
    throw new Error('Forbidden: no organization');
  }

  if (user.orgRole !== 'org:admin') {
    throw new Error('Forbidden: not an admin');
  }

  // Fetch the internal firmId to inject into context
  const { results: firms } = await d1Query<{ id: string }>(
    'SELECT id FROM Firms WHERE clerk_org_id = ? LIMIT 1',
    [user.orgId]
  );

  if (firms.length === 0) {
    // If the firm doesn't exist yet (e.g. during registration), we just return without firmId.
    // Endpoints that require the firm to exist should use requireAuthorized: true
    return user;
  }

  return { ...user, firmId: firms[0].id };
}

/**
 * Verify firm is authorized (has completed registration)
 * If successful, returns the firmId
 */
export async function requireAuthorizedFirm(orgId: string): Promise<string> {
  const result = await d1Query<{ id: string, is_authorized: number }>(
    'SELECT id, is_authorized FROM Firms WHERE clerk_org_id = ? LIMIT 1',
    [orgId]
  );

  const firm = result.results?.[0];
  if (!firm || !firm.is_authorized) {
    throw new Error('Forbidden: firm not authorized');
  }
  
  return firm.id;
}

/**
 * CSRF validation for POST/PUT/DELETE requests
 */
export async function validateCsrfToken(request: NextRequest): Promise<void> {
  if (['GET', 'HEAD', 'OPTIONS'].includes(request.method)) {
    return; // No CSRF check needed for safe methods
  }

  const csrfFromCookie = await getCsrfTokenFromCookie();
  const csrfFromRequest = request.headers.get('x-csrf-token');

  if (!await verifyCsrfToken(csrfFromRequest)) {
    logError('CSRF validation failed', { method: request.method, path: request.nextUrl.pathname });
    throw new Error('Invalid CSRF token');
  }
}

/**
 * Handle API errors with logging
 */
export function handleApiError(error: unknown, context?: Record<string, unknown>) {
  const message = error instanceof Error ? error.message : String(error);

  // Log to monitoring system
  logError(error as Error, context);

  // Map error messages to HTTP status codes
  if (message.includes('Unauthorized')) {
    return apiError('Unauthorized', 401);
  }
  if (message.includes('Forbidden')) {
    return apiError('Forbidden', 403);
  }
  if (message.includes('not found')) {
    return apiError('Not found', 404);
  }
  if (message.includes('Database')) {
    return apiError('Database error', 500);
  }

  // Generic error
  return apiError('Internal server error', 500);
}

/**
 * Unified API handler wrapper
 */
export function apiHandler(
  handler: (context: ApiContext) => Promise<NextResponse>,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    requireAuth?: boolean;
    requireFirmAuth?: boolean;
    requireCsrf?: boolean;
    requireAuthorized?: boolean;
  } = {}
) {
  return async (request: NextRequest) => {
    try {
      // Validate CSRF if needed
      if (options.requireCsrf) {
        await validateCsrfToken(request);
      }

      // Authenticate if needed
      let user: ApiUser | null = null;
      if (options.requireAuth || options.requireFirmAuth) {
        if (options.requireFirmAuth) {
          user = await requireFirmAuth();
        } else {
          user = await requireAuth();
        }
      }

      // Verify firm is authorized
      if (options.requireAuthorized && user?.orgId) {
        await requireAuthorizedFirm(user.orgId);
      }

      // Parse body if present
      let body: Record<string, unknown> = {};
      if (['POST', 'PUT'].includes(request.method)) {
        try {
          body = await request.json();
        } catch {
          return apiError('Invalid JSON', 400);
        }
      }

      // Call handler
      const context: ApiContext = {
        user: user!,
        method: request.method,
        body,
      };

      return await handler(context);
    } catch (error) {
      return handleApiError(error, { path: request.nextUrl.pathname });
    }
  };
}
