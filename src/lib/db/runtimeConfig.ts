function boundedInt(raw: string | undefined, fallback: number, min: number, max: number): number {
  if (raw === undefined || raw.trim() === '') return fallback;
  const value = Number(raw);
  return Number.isInteger(value) && value >= min && value <= max ? value : fallback;
}

/**
 * Free Render instances need headroom for Next.js and short-lived snapshot clones.
 * The pool remains larger than snapshot concurrency so auth/Telegram/storage work cannot starve.
 */
export function databaseRuntimeConfig(env: Record<string, string | undefined> = process.env) {
  const poolMax = boundedInt(env.DB_POOL_MAX, 8, 4, 16);
  const requestedActive = boundedInt(env.DB_ACTIVE_REQUESTS, 3, 1, 12);
  return {
    poolMax,
    activeRequests: Math.min(requestedActive, Math.max(1, poolMax - 3)),
    queueLimit: boundedInt(env.DB_REQUEST_QUEUE_LIMIT, 32, 4, 128),
    queueWaitMs: boundedInt(env.DB_REQUEST_QUEUE_WAIT_MS, 2500, 250, 10000),
    connectionTimeoutMs: boundedInt(env.DB_CONNECTION_TIMEOUT_MS, 10000, 1000, 30000),
    idleTimeoutMs: boundedInt(env.DB_IDLE_TIMEOUT_MS, 30000, 5000, 120000),
    statementTimeoutMs: boundedInt(env.DB_STATEMENT_TIMEOUT_MS, 15000, 1000, 60000),
    queryTimeoutMs: boundedInt(env.DB_QUERY_TIMEOUT_MS, 20000, 2000, 90000)
  };
}
