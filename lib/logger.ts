/**
 * Error Logging & Monitoring Setup
 * Centralizes all error handling with Sentry integration
 */

import { config } from './config';

// Sentry is not available for Next.js 16 yet.
// When a compatible version ships, add dynamic import here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const Sentry: any = null;

function validateConfig() {
  if (typeof window !== 'undefined' || config.nodeEnv !== 'production' || !config.sentryDsn) {
    return;
  }

  if (Sentry) {
    Sentry.init({
      dsn: config.sentryDsn,
      environment: config.nodeEnv,
      tracesSampleRate: 0.1,
      beforeSend(event: any) {
        // Filter out certain errors that don't need tracking
        if (event.exception) {
          const error = event.exception.values?.[0]?.value;
          if (error?.includes('NEXT_REDIRECT')) return null;
        }
        return event;
      },
    });
  }
}

validateConfig();

/**
 * Log an error with context
 */
export function logError(
  error: Error | string,
  context?: Record<string, unknown>
) {
  const message = typeof error === 'string' ? error : error.message;
  const err = typeof error === 'string' ? new Error(error) : error;

  if (config.nodeEnv === 'production' && Sentry) {
    Sentry.captureException(err, {
      contexts: {
        custom: context || {},
      },
    });
  } else {
    console.error(`[ERROR] ${message}`, context);
  }
}

/**
 * Log a warning
 */
export function logWarning(message: string, context?: Record<string, unknown>) {
  if (config.nodeEnv === 'production' && Sentry) {
    Sentry.captureMessage(message, 'warning');
  } else {
    console.warn(`[WARN] ${message}`, context);
  }
}

/**
 * Log info
 */
export function logInfo(message: string, context?: Record<string, unknown>) {
  if (config.nodeEnv === 'development') {
    console.info(`[INFO] ${message}`, context);
  }
}

/**
 * Wrap async function with error handling
 */
export async function withErrorHandling<T>(
  fn: () => Promise<T>,
  errorContext?: Record<string, unknown>
): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    logError(error as Error, errorContext);
    throw error; // Re-throw so caller can handle
  }
}
