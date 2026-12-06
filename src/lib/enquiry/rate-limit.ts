/**
 * Small in-memory rate limiter for enquiry submissions.
 *
 * It is best effort: each server instance keeps its own counts, and they reset when
 * the instance restarts. That is enough to blunt a burst from one address. For a
 * hard limit across instances use a shared store (for example Vercel KV / Upstash)
 * or the hosting platform's firewall rules.
 */
import "server-only";

const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const hits = new Map<string, number[]>();

export function rateLimit(key: string, now = Date.now()): { allowed: boolean; retryAfterSeconds: number } {
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) {
    hits.set(key, recent);
    return { allowed: false, retryAfterSeconds: Math.ceil((WINDOW_MS - (now - recent[0])) / 1000) };
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, times] of hits) if (times.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return { allowed: true, retryAfterSeconds: 0 };
}
