export type CircuitState = "CLOSED" | "OPEN" | "HALF_OPEN";

interface BreakerRecord {
  state: CircuitState;
  failures: number;
  openedAt: number;
}

interface BreakerOptions {
  failureThreshold?: number;
  cooldownMs?: number;
  timeoutMs?: number;
}

const breakers = new Map<string, BreakerRecord>();

export function getCircuitState(name: string): CircuitState {
  const rec = breakers.get(name);
  if (!rec) return "CLOSED";
  return rec.state;
}

export function resetCircuit(name: string) {
  breakers.delete(name);
}

/**
 * Stateful circuit breaker (CLOSED -> OPEN -> HALF_OPEN) with per-call AbortSignal timeout.
 * Prevents cascading latency when external APIs (Groq, Cloudflare AI, Resend, etc.) degrade.
 */
export async function withCircuitBreaker<T>(
  serviceName: string,
  fn: (signal: AbortSignal) => Promise<T>,
  opts: BreakerOptions = {}
): Promise<T> {
  const failureThreshold = opts.failureThreshold ?? 3;
  const cooldownMs = opts.cooldownMs ?? 60_000;
  const timeoutMs = opts.timeoutMs ?? 8_000;

  const now = Date.now();
  const rec: BreakerRecord = breakers.get(serviceName) ?? {
    state: "CLOSED",
    failures: 0,
    openedAt: 0,
  };

  if (rec.state === "OPEN") {
    if (now - rec.openedAt < cooldownMs) {
      throw new Error(`Circuit OPEN for ${serviceName}`);
    }
    rec.state = "HALF_OPEN";
    breakers.set(serviceName, rec);
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const result = await fn(controller.signal);
    breakers.set(serviceName, { state: "CLOSED", failures: 0, openedAt: 0 });
    return result;
  } catch (err) {
    const failures = rec.failures + 1;
    const shouldOpen = rec.state === "HALF_OPEN" || failures >= failureThreshold;
    breakers.set(serviceName, {
      state: shouldOpen ? "OPEN" : "CLOSED",
      failures,
      openedAt: shouldOpen ? Date.now() : rec.openedAt,
    });
    throw err;
  } finally {
    clearTimeout(timer);
  }
}
