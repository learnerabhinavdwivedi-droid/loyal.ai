'use client';

import { useEffect, useState, useCallback, createContext, useContext, ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

type ToastType = 'success' | 'error' | 'info' | 'warning';

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
}

interface ToastContextValue {
  toast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextValue>({ toast: () => {} });

export function useToast() {
  return useContext(ToastContext);
}

const ICONS: Record<ToastType, string> = {
  success: '✅',
  error: '❌',
  info: 'ℹ️',
  warning: '⚠️',
};

const COLORS: Record<ToastType, { bg: string; border: string; text: string }> = {
  success: { bg: '#ECFDF5', border: '#A7F3D0', text: '#065F46' },
  error: { bg: '#FEF2F2', border: '#FECACA', text: '#991B1B' },
  info: { bg: '#EFF6FF', border: '#BFDBFE', text: '#1E40AF' },
  warning: { bg: '#FFFBEB', border: '#FDE68A', text: '#92400E' },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const toast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 4000);
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      {/* Toast container */}
      <div style={{
        position: 'fixed', bottom: 24, right: 24, zIndex: 200,
        display: 'flex', flexDirection: 'column', gap: 8,
        pointerEvents: 'none',
      }}>
        <AnimatePresence>
          {toasts.map(t => {
            const color = COLORS[t.type];
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 60, scale: 0.9 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                style={{
                  pointerEvents: 'auto',
                  display: 'flex', alignItems: 'center', gap: 10,
                  padding: '0.75rem 1rem',
                  background: color.bg, color: color.text,
                  border: `1px solid ${color.border}`,
                  borderRadius: 12, boxShadow: '0 4px 16px rgba(0,0,0,0.10)',
                  fontSize: 14, fontWeight: 500,
                  maxWidth: 380, cursor: 'pointer',
                }}
                onClick={() => removeToast(t.id)}
              >
                <span style={{ fontSize: 16, flexShrink: 0 }}>{ICONS[t.type]}</span>
                <span>{t.message}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
