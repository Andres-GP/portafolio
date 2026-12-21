/**
 * Best-effort, per-instance sliding-window rate limit (serverless instances don't share memory,
 * so this only slows down bursts; it's not a hard guarantee).
 */
export function createRateLimiter({ limit, windowMs, maxKeys = 500 }: { limit: number; windowMs: number; maxKeys?: number }) {
  const hits = new Map<string, number[]>();
  return {
    /** Records a hit and returns true if this key is over the limit. */
    hit(key: string, now = Date.now()) {
      // Drop stale keys now and then so the map can't grow forever on a warm instance.
      if (hits.size >= maxKeys) for (const [k, ts] of hits) if (now - ts[ts.length - 1] >= windowMs) hits.delete(k);
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      recent.push(now);
      hits.set(key, recent);
      return recent.length > limit;
    },
    size: () => hits.size,
  };
}
