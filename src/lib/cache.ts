const localCache = new Map<string, { expiresAt: number; value: unknown }>();

/**
 * Dual-layer read cache: uses Upstash Redis REST when configured,
 * with automatic in-memory TTL fallback for zero-config deployments.
 */
export async function getCachedOrFetch<T>(
  key: string,
  ttlSeconds: number,
  fetcher: () => Promise<T>,
  forceRefresh = false
): Promise<T> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "");
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const cacheKey = `cache:${key}`;

  if (!forceRefresh) {
    // 1. Check in-memory L1 cache
    const mem = localCache.get(cacheKey);
    if (mem && mem.expiresAt > Date.now()) {
      return mem.value as T;
    }

    // 2. Check Upstash Redis L2 cache
    if (upstashUrl && upstashToken) {
      try {
        const res = await fetch(`${upstashUrl}/get/${encodeURIComponent(cacheKey)}`, {
          headers: { Authorization: `Bearer ${upstashToken}` },
        });
        if (res.ok) {
          const data = (await res.json()) as { result?: string | null };
          if (data?.result) {
            const parsed = JSON.parse(data.result) as T;
            localCache.set(cacheKey, {
              expiresAt: Date.now() + ttlSeconds * 1000,
              value: parsed,
            });
            return parsed;
          }
        }
      } catch {
        // Fall through to fetcher
      }
    }
  }

  const fresh = await fetcher();
  localCache.set(cacheKey, {
    expiresAt: Date.now() + ttlSeconds * 1000,
    value: fresh,
  });

  if (localCache.size > 200) {
    const oldestKey = localCache.keys().next().value;
    if (oldestKey) localCache.delete(oldestKey);
  }

  if (upstashUrl && upstashToken) {
    try {
      await fetch(`${upstashUrl}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([["SET", cacheKey, JSON.stringify(fresh), "EX", ttlSeconds]]),
      });
    } catch {
      // Non-fatal cache write error
    }
  }

  return fresh;
}
