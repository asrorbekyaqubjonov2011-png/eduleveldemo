export type HealthPayload = {
  status: 'ok';
  service: 'edulevel';
  revision: string;
  uptimeSeconds: number;
  timestamp: string;
};

function safeRevision(value: string | undefined): string {
  const normalized = value?.trim() || '';
  return /^[a-f0-9]{7,64}$/i.test(normalized) ? normalized.slice(0, 12).toLowerCase() : 'unknown';
}

/**
 * A liveness payload for Render and external monitors.
 *
 * This deliberately does not query Postgres: Render probes frequently and a database
 * round-trip on every probe would consume free-tier connections and could make a short
 * Supabase interruption restart an otherwise healthy application process.
 */
export function buildHealthPayload(now = new Date(), uptime = process.uptime()): HealthPayload {
  return {
    status: 'ok',
    service: 'edulevel',
    revision: safeRevision(process.env.RENDER_GIT_COMMIT || process.env.GIT_COMMIT_SHA),
    uptimeSeconds: Math.max(0, Math.floor(Number.isFinite(uptime) ? uptime : 0)),
    timestamp: now.toISOString()
  };
}
