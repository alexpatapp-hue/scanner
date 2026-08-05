/**
 * Minimal in-memory sliding-window rate limiter.
 *
 * v1 intentionally keeps this in-process: it is enough to blunt casual abuse
 * of the scan endpoint (which drives an expensive headless-browser launch).
 * On serverless the in-memory state is per-instance and resets on cold start,
 * so this is a speed bump, not a hard quota — a production deployment behind a
 * shared store (e.g. Redis / Upstash) should replace this. Documented as such
 * in the README.
 */

interface Window {
  count: number;
  resetAt: number;
}

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 5; // per IP per window

const buckets = new Map<string, Window>();

// Opportunistic cleanup so the map does not grow unbounded across a long-lived
// process. Runs at most once per window on access.
let lastSweep = 0;
function sweep(now: number) {
  if (now - lastSweep < WINDOW_MS) return;
  lastSweep = now;
  for (const [key, w] of buckets) {
    if (w.resetAt <= now) buckets.delete(key);
  }
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  identifier: string,
  now: number = Date.now(),
): RateLimitResult {
  sweep(now);
  const existing = buckets.get(identifier);

  if (!existing || existing.resetAt <= now) {
    buckets.set(identifier, { count: 1, resetAt: now + WINDOW_MS });
    return { allowed: true, remaining: MAX_REQUESTS - 1, retryAfterSeconds: 0 };
  }

  if (existing.count >= MAX_REQUESTS) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.ceil((existing.resetAt - now) / 1000),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: MAX_REQUESTS - existing.count,
    retryAfterSeconds: 0,
  };
}

/** Best-effort client IP extraction from proxy headers. */
export function clientIdentifier(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    // First entry is the original client.
    return forwarded.split(",")[0].trim();
  }
  return headers.get("x-real-ip") || "unknown";
}
