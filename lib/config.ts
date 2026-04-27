/**
 * Environment & Configuration Validation
 * Ensures all required vars are set at startup
 */

const requiredEnvVars = [
  'CLOUDFLARE_D1_ENDPOINT',
  'CLOUDFLARE_ACCOUNT_ID',
  'CLOUDFLARE_API_TOKEN',
  'CLOUDFLARE_KV_NAMESPACE_ID',
  'CLERK_SECRET_KEY',
  'NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY',
] as const;

function validateConfig() {
  const missing: string[] = [];

  for (const key of requiredEnvVars) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables:\n${missing.map(k => `  - ${k}`).join('\n')}\n` +
      `Please set these in .env.local and restart.`
    );
  }
}

// Validate on import (server-side only)
if (typeof window === 'undefined') {
  validateConfig();
}

export const config = {
  d1Endpoint: process.env.CLOUDFLARE_D1_ENDPOINT!,
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID!,
  apiToken: process.env.CLOUDFLARE_API_TOKEN!,
  kvNamespaceId: process.env.CLOUDFLARE_KV_NAMESPACE_ID!,
  kvNamespaceId2: process.env.CLOUDFLARE_KV_NAMESPACE_ID_2 || process.env.CLOUDFLARE_KV_NAMESPACE_ID!,
  r2BucketName: process.env.CLOUDFLARE_R2_BUCKET_NAME || 'loyal-ai-offers',
  clerkSecretKey: process.env.CLERK_SECRET_KEY!,
  sentryDsn: process.env.NEXT_PUBLIC_SENTRY_DSN || '',
  nodeEnv: process.env.NODE_ENV || 'development',
};

export { validateConfig };
