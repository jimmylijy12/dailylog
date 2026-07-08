import "server-only";

/**
 * Simple in-memory sliding-window rate limiter. Good enough for a
 * single-instance Node deployment; it resets on redeploy/restart and
 * doesn't share state across multiple instances. Swap for a shared store
 * (e.g. Upstash Redis) before running more than one server instance.
 */
const hits = new Map<string, number[]>();

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const timestamps = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (timestamps.length >= limit) {
    hits.set(key, timestamps);
    return false;
  }
  timestamps.push(now);
  hits.set(key, timestamps);
  return true;
}
