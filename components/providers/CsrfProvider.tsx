'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { getCsrfToken } from '@/app/actions/csrf';

const CsrfContext = createContext<string | null>(null);

/**
 * Hook to get the current CSRF token.
 * Must be used within <CsrfProvider>.
 */
export function useCsrf(): string | null {
  return useContext(CsrfContext);
}

/**
 * Hook that returns a fetch wrapper with CSRF + JSON headers pre-configured.
 * Usage:
 *   const secureFetch = useSecureFetch();
 *   await secureFetch('/api/firm/schemes', { method: 'POST', body: JSON.stringify(data) });
 */
export function useSecureFetch() {
  const csrfToken = useCsrf();

  return async (url: string, options: RequestInit = {}) => {
    const headers = new Headers(options.headers);
    headers.set('Content-Type', 'application/json');
    if (csrfToken) {
      headers.set('X-CSRF-Token', csrfToken);
    }
    return fetch(url, { ...options, headers });
  };
}

/**
 * Provides CSRF token to all child components.
 * Fetches a new token on mount via server action.
 */
export function CsrfProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    getCsrfToken().then(setToken).catch(() => {
      // Silently fail — CSRF will be enforced server-side
      console.warn('[CSRF] Failed to fetch token');
    });
  }, []);

  return (
    <CsrfContext.Provider value={token}>
      {children}
    </CsrfContext.Provider>
  );
}
