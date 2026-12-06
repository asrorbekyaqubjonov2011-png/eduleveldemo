'use client';
import React, { useCallback, useEffect, useState } from 'react';

type Hist = { at: string; reason: string; count: number; status: number | null; ok: boolean; message: string; sample: string[] };
type Info = { host: string; keyLocation: string; totalUrls: number; submittedUrls: number; pending: number; pendingSample: string[]; failed: number; lastAttemptAt: string | null; history: Hist[]; note: string };

/** IndexNow status and manual submit for the owner. Accepted submissions are not an indexing guarantee. */
export const OwnerIndexNow: React.FC = () => {
  const [info, setInfo] = useState<Info | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/owner/indexnow', { cache: 'no-store' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.host) throw new Error(data.message || 'IndexNow holatini yuklab bo‘lmadi.');
      setInfo(data as Info);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'IndexNow holatini yuklab bo‘lmadi.');
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const run = async (action: 'submit' | 'retry') => {
    setBusy(true);
    setMsg('');
    setError('');
    try {
      const res = await fetch('/api/owner/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) });
      const d = await res.json().catch(() => ({}));
      if (!res.ok || !d.success) {
        setError(d.message || 'IndexNow so‘rovi bajarilmadi. Qayta urinib ko‘ring.');
        return;
      }
      setMsg(d.message || 'IndexNow so‘rovi qabul qilindi.');
      await load();
    } catch {
      setError('IndexNow serveriga ulanib bo‘lmadi. Qayta urinib ko‘ring.');
    } finally {
      setBusy(false);
    }
  };

  if (!info) {
    return (
      <section aria-label="IndexNow holati" aria-busy={loading} className="liquid-glass rounded-3xl border border-white/60 bg-white/65 p-5 dark:border-white/10 dark:bg-white/[0.04]">
        <h3 className="text-[16px] font-semibold">IndexNow (Bing, Yandex)</h3>
        {loading ? <p role="status" className="mt-2 text-[13px] text-ink-muted">Indexlash holati yuklanmoqda…</p> : null}
        {error ? (
          <div className="mt-3 flex flex-col gap-3 rounded-2xl border border-rose-500/25 bg-rose-500/[0.07] p-4 sm:flex-row sm:items-center sm:justify-between">
            <p role="alert" className="text-[13px] text-rose-700 dark:text-rose-300">{error}</p>
            <button type="button" onClick={() => void load()} className="min-h-11 shrink-0 rounded-xl border border-rose-500/30 px-4 text-[13px] font-semibold text-rose-700 hover:bg-rose-500/10 dark:text-rose-300">Qayta yuklash</button>
          </div>
        ) : null}
      </section>
    );
  }
  return (
    <section aria-label="IndexNow holati" aria-busy={loading || busy} className="liquid-glass space-y-3 rounded-3xl border border-white/60 bg-white/70 p-5 dark:border-white/10 dark:bg-white/[0.04]">
      <h3 className="text-[16px] font-semibold">IndexNow (Bing, Yandex)</h3>
      <p className="text-[12.5px] text-ink-muted">Faqat yangi yoki o‘zgargan sahifalar yuboriladi. Qabul qilinishi indekslanishni kafolatlamaydi. Kalit fayli: <span className="font-mono break-all">{info.keyLocation}</span></p>
      <dl className="grid grid-cols-2 gap-2 text-[13px] sm:grid-cols-4">
        <div><dt className="text-ink-muted">Sitemap URL</dt><dd className="font-semibold">{info.totalUrls}</dd></div>
        <div><dt className="text-ink-muted">Yuborilgan</dt><dd className="font-semibold">{info.submittedUrls}</dd></div>
        <div><dt className="text-ink-muted">Navbatda (yangi)</dt><dd className="font-semibold">{info.pending}</dd></div>
        <div><dt className="text-ink-muted">Xato (qayta urinish)</dt><dd className="font-semibold">{info.failed}</dd></div>
      </dl>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={busy || info.pending === 0} onClick={() => run('submit')} className="min-h-[44px] rounded-xl border border-ember-500 px-4 text-[13px] font-semibold text-ember-700 disabled:opacity-50 dark:text-ember-300">{busy ? 'Yuborilmoqda…' : 'Yangilarini yuborish'}</button>
        <button type="button" disabled={busy || info.failed === 0} onClick={() => run('retry')} className="min-h-[44px] rounded-xl border border-black/10 px-4 text-[13px] font-semibold disabled:opacity-50 dark:border-white/15">Xatolarni qayta yuborish</button>
      </div>
      {error ? <p role="alert" className="rounded-xl bg-rose-500/10 px-3 py-2 text-[13px] text-rose-700 dark:text-rose-300">{error}</p> : null}
      {msg ? <p role="status" className="rounded-xl bg-emerald-500/10 px-3 py-2 text-[13px] text-emerald-800 dark:text-emerald-300">{msg}</p> : null}
      {info.history.length ? (
        <ul className="space-y-1 text-[12.5px] text-ink-muted">
          {info.history.slice(0, 6).map((h) => (
            <li key={h.at}>{new Date(h.at).toLocaleString('uz-UZ')} · {h.reason} · {h.count} ta · {h.ok ? '✓' : '✗'} {h.message}</li>
          ))}
        </ul>
      ) : <p className="text-[12.5px] text-ink-muted">Hali yuborilmagan.</p>}
    </section>
  );
};
