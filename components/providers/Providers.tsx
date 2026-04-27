'use client';

import { ReactNode } from 'react';
import { CsrfProvider } from '@/components/providers/CsrfProvider';
import { ToastProvider } from '@/components/ui/Toast';

/**
 * Client-side providers wrapper.
 * Wraps children with CSRF + Toast contexts.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <CsrfProvider>
      <ToastProvider>
        {children}
      </ToastProvider>
    </CsrfProvider>
  );
}
