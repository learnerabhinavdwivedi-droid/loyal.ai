/**
 * Cloudflare KV REST API helpers for:
 * - Rate limiting (5 scan attempts / 10 min / IP)
 * - Firm metadata caching
 */

const kvBase = () =>
  `https://api.cloudflare.com/client/v4/accounts/${process.env.CLOUDFLARE_ACCOUNT_ID}/storage/kv/namespaces`;

const headers = () => ({
  Authorization: `Bearer ${process.env.CLOUDFLARE_API_TOKEN}`,
  'Content-Type': 'application/json',
});

// ── Rate Limiting ──────────────────────────────────────────────
const RATE_KV_NS = () => process.env.CLOUDFLARE_KV_NAMESPACE_ID!;
const WINDOW_SECS = 600; // 10 minutes
const MAX_ATTEMPTS = 5;

export async function checkRateLimit(ip: string): Promise<{ allowed: boolean; remaining: number; limit: number }> {
  const key = `rl:${ip}`;
  const url = `${kvBase()}/${RATE_KV_NS()}/values/${encodeURIComponent(key)}`;

  const getRes = await fetch(url, { headers: headers() });
  const current = getRes.ok ? parseInt(await getRes.text(), 10) : 0;

  if (current >= MAX_ATTEMPTS) return { allowed: false, remaining: 0, limit: MAX_ATTEMPTS };

  // Increment
  const newCount = current + 1;
  await fetch(url + `?expiration_ttl=${WINDOW_SECS}`, {
    method: 'PUT',
    headers: headers(),
    body: String(newCount),
  });

  return { allowed: true, remaining: MAX_ATTEMPTS - newCount, limit: MAX_ATTEMPTS };
}

// ── Firm Cache ─────────────────────────────────────────────────
const CACHE_KV_NS = () => process.env.CLOUDFLARE_KV_NAMESPACE_ID_2 ?? process.env.CLOUDFLARE_KV_NAMESPACE_ID!;

export async function getFirmCache(orgId: string): Promise<Record<string, unknown> | null> {
  const key = `firm:${orgId}`;
  const url = `${kvBase()}/${CACHE_KV_NS()}/values/${encodeURIComponent(key)}`;
  const res = await fetch(url, { headers: headers() });
  if (!res.ok) return null;
  try { return JSON.parse(await res.text()); } catch { return null; }
}

export async function setFirmCache(orgId: string, data: Record<string, unknown>): Promise<void> {
  const key = `firm:${orgId}`;
  const url = `${kvBase()}/${CACHE_KV_NS()}/values/${encodeURIComponent(key)}?expiration_ttl=300`;
  await fetch(url, { method: 'PUT', headers: headers(), body: JSON.stringify(data) });
}
