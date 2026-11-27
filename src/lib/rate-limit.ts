/** Tiny in-memory rate limiter for anonymous booking endpoints (per-IP).
 *  NOTE: single-instance only. For multi-instance production, swap for
 *  Upstash Redis / Vercel KV — the interface (check) stays the same. */
const hits = new Map<string, { count: number; resetAt: number }>();
export function rateLimit(key: string, limit = 10, windowMs = 60_000): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const entry = hits.get(key);
  if (!entry || now > entry.resetAt) { hits.set(key, { count: 1, resetAt: now + windowMs }); return { allowed: true }; }
  if (entry.count >= limit) return { allowed: false, retryAfterSec: Math.ceil((entry.resetAt - now) / 1000) };
  entry.count += 1; return { allowed: true };
}
export function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
}
