interface RateLimitOptions {
  keyPrefix: string;
  limit: number;
  windowSeconds: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

// Fallback in-memory sliding window store for single-instance / local dev
const memoryStore = new Map<string, number[]>();

function getClientIp(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]?.trim() || "unknown";
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

export async function checkRateLimit(
  req: Request,
  opts: RateLimitOptions
): Promise<RateLimitResult> {
  const ip = getClientIp(req);
  const key = `rl:${opts.keyPrefix}:${ip}`;
  const nowSec = Math.floor(Date.now() / 1000);

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  // Use Upstash Redis REST sliding window when configured
  if (upstashUrl && upstashToken) {
    try {
      const res = await fetch(`${upstashUrl.replace(/\/$/, "")}/pipeline`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${upstashToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify([
          ["INCR", key],
          ["EXPIRE", key, opts.windowSeconds, "NX"],
          ["TTL", key],
        ]),
      });

      if (res.ok) {
        const data = (await res.json()) as Array<{ result?: number }>;
        const count = Number(data?.[0]?.result ?? 1);
        const ttl = Math.max(1, Number(data?.[2]?.result ?? opts.windowSeconds));
        const allowed = count <= opts.limit;
        return {
          allowed,
          remaining: Math.max(0, opts.limit - count),
          retryAfterSeconds: allowed ? 0 : ttl,
        };
      }
    } catch {
      // Fall back to local memory store if Upstash is unreachable
    }
  }

  // Local sliding-window fallback
  const windowStart = nowSec - opts.windowSeconds;
  const existing = (memoryStore.get(key) ?? []).filter((ts) => ts > windowStart);
  existing.push(nowSec);
  memoryStore.set(key, existing);

  // Prevent unbounded memory growth
  if (memoryStore.size > 500) {
    const firstKey = memoryStore.keys().next().value;
    if (firstKey) memoryStore.delete(firstKey);
  }

  const allowed = existing.length <= opts.limit;
  const oldest = existing[0] ?? nowSec;
  const retryAfterSeconds = allowed
    ? 0
    : Math.max(1, oldest + opts.windowSeconds - nowSec);

  return {
    allowed,
    remaining: Math.max(0, opts.limit - existing.length),
    retryAfterSeconds,
  };
}
