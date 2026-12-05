/** Returns a canonical HTTPS URL safe to place in a user-facing href. */
export function safeExternalHttps(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    return url.toString();
  } catch {
    return null;
  }
}

/** Accepts a Telegram handle or an HTTPS t.me/telegram.me URL and returns a safe canonical link. */
export function telegramHref(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const raw = value.trim();
  if (!raw) return null;
  const handle = raw.replace(/^@/, '').replace(/^t\.me\//i, '');
  const candidate = /^[A-Za-z][A-Za-z0-9_]{4,63}$/.test(handle) ? `https://t.me/${handle}` : raw;
  const safe = safeExternalHttps(candidate);
  if (!safe) return null;
  const host = new URL(safe).hostname.toLowerCase();
  return host === 't.me' || host === 'telegram.me' || host === 'www.telegram.me' ? safe : null;
}
