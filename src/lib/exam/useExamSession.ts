'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../services/api';

export interface ExamReviewItem {
  id: string;
  given: string | number | null;
  isCorrect: boolean;
  correctAnswer?: string;
  correctAnswerIndex?: number;
  explanation?: string;
  evidenceQuote?: string;
  evidenceParagraphLabel?: string;
}

export interface ExamResultSummary {
  correctCount: number;
  totalQuestions: number;
  percentage: number;
  score: number;
  maxScore: number;
  band?: number;
  cefrLevel?: string;
  scaleNote: string;
}

let guestFallbackKey: string | null = null;
export function guestKey(): string {
  try {
    let k = localStorage.getItem('edulevel_guest_key');
    if (!k) {
      k = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/-/g, '');
      localStorage.setItem('edulevel_guest_key', k);
    }
    guestFallbackKey = k;
    return k;
  } catch {
    guestFallbackKey ??= 'anon' + (globalThis.crypto?.randomUUID?.() || Math.random().toString(36).slice(2));
    return guestFallbackKey;
  }
}

/** Preserve save order even when an earlier request is slow or fails. */
export function createExamSaveQueue() {
  let tail: Promise<void> = Promise.resolve();
  return (send: () => Promise<void>): Promise<void> => {
    const task = tail.then(send);
    tail = task.catch(() => {});
    return task;
  };
}

/**
 * Timed exam session backed by the server:
 * - the deadline comes from the server (refresh-safe, cannot be extended client-side);
 * - answers are mirrored to localStorage instantly and autosaved to the server;
 * - after a refresh the same session (and its answers) is restored;
 * - submit is idempotent and returns the server-computed result and review.
 */
export function useExamSession(testId: string | null, opts: { onExpire?: () => void } = {}) {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const sessionIdRef = useRef<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [status, setStatus] = useState<'idle' | 'starting' | 'active' | 'submitting' | 'done' | 'error'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<'saved' | 'saving' | 'offline'>('saved');
  const endsAtRef = useRef<number>(0);
  const offsetRef = useRef<number>(0);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveQueue = useRef(createExamSaveQueue());
  const latestAnswers = useRef<Record<string, string | number>>({});
  const saveRevision = useRef(0);
  const savedRevision = useRef(0);
  const pendingRestore = useRef(false);
  const expiredRef = useRef(false);
  const onExpireRef = useRef(opts.onExpire);
  useEffect(() => {
    onExpireRef.current = opts.onExpire;
  });

  const isGuestRef = useRef(true);

  const start = useCallback(
    async (isGuest: boolean) => {
      if (!testId) return null;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      isGuestRef.current = isGuest;
      setStatus('starting');
      setError(null);
      expiredRef.current = false;
      const res = await api.startExam(testId, isGuest ? guestKey() : undefined).catch(() => null);
      if (!res?.success) {
        setStatus('error');
        setError(res?.message || 'Testni boshlab bo‘lmadi. Internet aloqasini tekshiring.');
        return null;
      }
      const s = res.session;
      offsetRef.current = new Date(res.serverNow).getTime() - Date.now();
      endsAtRef.current = new Date(s.endsAt).getTime();
      let restored: Record<string, string | number> = s.answers || {};
      try {
        const local = JSON.parse(localStorage.getItem('exam:' + s.id) || 'null');
        if (local && typeof local === 'object') restored = { ...restored, ...local };
      } catch {}
      setSessionId(s.id);
      sessionIdRef.current = s.id;
      latestAnswers.current = restored;
      saveRevision.current = 0;
      pendingRestore.current = JSON.stringify(restored) !== JSON.stringify(s.answers || {});
      savedRevision.current = pendingRestore.current ? -1 : 0;
      setSaveState(pendingRestore.current ? 'saving' : 'saved');
      setAnswers(restored);
      setStatus('active');
      return { sessionId: s.id as string, transcripts: res.transcripts as { sectionId: string; transcript: string }[] | undefined, restored };
    },
    [testId]
  );

  // Ticking countdown from the server deadline
  useEffect(() => {
    if (status !== 'active') return;
    const tick = () => {
      const left = Math.max(0, Math.round((endsAtRef.current - (Date.now() + offsetRef.current)) / 1000));
      setSecondsLeft(left);
      if (left === 0 && !expiredRef.current) {
        expiredRef.current = true;
        onExpireRef.current?.();
      }
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [status]);

  const flush = useCallback(
    async (next: Record<string, string | number>, revision: number) => {
      if (!testId || !sessionId) return;
      setSaveState('saving');
      // A slower old request must never reach the server after a newer answer.
      // Keep saves for this browser session in one queue and take the latest
      // answers when each queued request actually starts.
      await saveQueue.current(async () => {
        if (sessionIdRef.current !== sessionId) return;
        const current = revision === saveRevision.current ? next : latestAnswers.current;
        const currentRevision = saveRevision.current;
        const res = await api.saveExam(testId, sessionId, current, isGuestRef.current ? guestKey() : undefined).catch(() => null);
        if (sessionIdRef.current === sessionId && currentRevision === saveRevision.current) {
          if (res?.success) savedRevision.current = currentRevision;
          setSaveState(res?.success ? 'saved' : 'offline');
        }
      });
    },
    [testId, sessionId]
  );

  useEffect(() => {
    if (!pendingRestore.current || !sessionId) return;
    pendingRestore.current = false;
    void flush(latestAnswers.current, saveRevision.current);
  }, [sessionId, flush]);

  const setAnswer = useCallback(
    (qid: string, value: string | number) => {
      const next = { ...latestAnswers.current, [qid]: value };
      latestAnswers.current = next;
      const revision = ++saveRevision.current;
      setAnswers(next);
      if (sessionId) {
        setSaveState('saving');
        try {
          localStorage.setItem('exam:' + sessionId, JSON.stringify(next));
        } catch {}
        if (saveTimer.current) clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(() => flush(next, revision), 1200);
      }
    },
    [sessionId, flush]
  );

  useEffect(() => {
    if (saveState !== 'offline' || !sessionId) return;
    const retry = () => void flush(latestAnswers.current, saveRevision.current);
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [saveState, sessionId, flush]);

  const saveNow = useCallback(async () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    if (sessionId && saveRevision.current !== savedRevision.current) {
      await flush(latestAnswers.current, saveRevision.current);
    }
  }, [sessionId, flush]);

  const submit = useCallback(
    async (override?: Record<string, string | number>) => {
      if (!testId) return null;
      if (saveTimer.current) clearTimeout(saveTimer.current);
      setStatus('submitting');
      const finalAnswers = override || latestAnswers.current;
      const res = await api
        .submitExam(testId, sessionId || undefined, finalAnswers, 0, isGuestRef.current ? guestKey() : undefined)
        .catch(() => null);
      if (!res?.success) {
        setStatus('active');
        setError(res?.message || 'Topshirib bo‘lmadi. Javoblaringiz saqlangan — qayta urinib ko‘ring.');
        return null;
      }
      try {
        if (sessionId) localStorage.removeItem('exam:' + sessionId);
      } catch {}
      sessionIdRef.current = null;
      setStatus('done');
      return res as { attempt: any; review: ExamReviewItem[]; result: ExamResultSummary; late?: boolean; duplicate?: boolean };
    },
    [testId, sessionId]
  );

  const reset = useCallback(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSessionId(null);
    sessionIdRef.current = null;
    latestAnswers.current = {};
    saveRevision.current = 0;
    savedRevision.current = 0;
    pendingRestore.current = false;
    setAnswers({});
    setSecondsLeft(null);
    setStatus('idle');
    setError(null);
  }, []);

  useEffect(() => () => {
    if (saveTimer.current) clearTimeout(saveTimer.current);
  }, []);

  return { sessionId, answers, setAnswer, secondsLeft, status, error, saveState, start, submit, reset, saveNow };
}

/** Index the server review by question id. */
export function reviewMap(review: ExamReviewItem[] | undefined | null): Record<string, ExamReviewItem> {
  const m: Record<string, ExamReviewItem> = {};
  (review || []).forEach((r) => (m[r.id] = r));
  return m;
}
