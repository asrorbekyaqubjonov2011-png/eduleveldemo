import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BookOpen, CheckCircle2, Headphones, Languages, Loader2, Mic, PenTool, Puzzle, RotateCw, WifiOff, XCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { api } from '../../services/api';
import type { Exercise, ExerciseAttempt, ExerciseLevel, ExerciseQuestion, ExerciseSkill } from '../../types';
import { exerciseDraftKey, parseExerciseDraft, serializeExerciseDraft } from '../../lib/exerciseDraft';

const SKILLS: Array<{ id: ExerciseSkill; label: string; hint: string; icon: React.ElementType }> = [
  { id: 'reading', label: 'Reading', hint: 'Matnni o‘qing va savollarga javob bering', icon: BookOpen },
  { id: 'listening', label: 'Listening', hint: 'Audioni tinglang va javob bering', icon: Headphones },
  { id: 'speaking', label: 'Speaking', hint: 'Savollarga javob bering, AI nutqingizni baholaydi', icon: Mic },
  { id: 'writing', label: 'Writing', hint: 'Topshiriqni bajaring, AI taxminiy baho beradi', icon: PenTool },
  { id: 'grammar', label: 'Grammar', hint: 'Qoidani amalda qo‘llang va xatolaringizni tahlil qiling', icon: Puzzle },
  { id: 'translation', label: 'Tarjima', hint: 'Gap va iboralarni ma’noni saqlagan holda tarjima qiling', icon: Languages }
];

const LEVELS: Array<'all' | ExerciseLevel> = ['all', 'A2', 'B1', 'B2', 'C1'];

/**
 * Mashqlar: published exercises by skill. Auto-graded answers are scored on the server;
 * writing and speaking answers can be checked by AI as a practice estimate.
 */
export const ExercisesView: React.FC<{ initialSkill?: ExerciseSkill }> = ({ initialSkill }) => {
  const { db, currentUser, refreshDb } = useApp();
  const [skill, setSkill] = useState<ExerciseSkill>(initialSkill ?? 'reading');
  const [level, setLevel] = useState<'all' | ExerciseLevel>('all');
  const [openId, setOpenId] = useState<string | null>(null);

  const exercises = useMemo(
    () => (db.exercises || []).filter((e) =>
      e.status === 'published' &&
      e.skill === skill &&
      (!e.track || e.track === 'all' || e.track === currentUser?.track) &&
      (level === 'all' || e.level === level)
    ),
    [currentUser?.track, db.exercises, skill, level]
  );
  const open = openId ? (db.exercises || []).find((e) =>
    e.id === openId &&
    e.status === 'published' &&
    (!e.track || e.track === 'all' || e.track === currentUser?.track)
  ) : undefined;

  if (open) {
    return (
      <ExercisePlayer
        exercise={open}
        draftOwnerId={currentUser?.id || 'guest'}
        attempts={(db.exerciseAttempts || []).filter((a) => a.exerciseId === open.id)}
        onBack={() => setOpenId(null)}
        onSubmitted={refreshDb}
      />
    );
  }

  const active = SKILLS.find((s) => s.id === skill)!;

  return (
    <section className="mx-auto max-w-5xl space-y-6 px-4 py-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-extrabold text-ink dark:text-white">Mashqlar</h1>
        <p className="text-[13.5px] text-ink-muted dark:text-stone-400">{active.hint}.</p>
      </header>

      <div role="tablist" aria-label="Ko‘nikmalar" className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
        {SKILLS.map((s) => {
          const Icon = s.icon;
          const selected = s.id === skill;
          return (
            <button
              key={s.id}
              role="tab"
              aria-selected={selected}
              onClick={() => setSkill(s.id)}
              className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-left text-[14px] font-semibold transition-colors ${
                selected
                  ? 'border-ember-500/60 bg-ember-500/10 text-ink dark:text-white'
                  : 'border-line/80 bg-white/70 text-ink-muted hover:border-ink/30 dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-300'
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {s.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Daraja">
        {LEVELS.map((l) => (
          <button
            key={l}
            onClick={() => setLevel(l)}
            aria-pressed={level === l}
            className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold ${
              level === l ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'border-line/80 text-ink-muted dark:border-white/10 dark:text-stone-300'
            }`}
          >
            {l === 'all' ? 'Barchasi' : l}
          </button>
        ))}
      </div>

      {exercises.length > 1 ? (
        <button
          type="button"
          onClick={() => {
            const undone = exercises.filter((e) => !(db.exerciseAttempts || []).some((a) => a.exerciseId === e.id));
            const pool = undone.length ? undone : exercises;
            setOpenId(pool[Math.floor(Math.random() * pool.length)].id);
          }}
          className="inline-flex h-10 items-center gap-2 rounded-full border border-[#f2650f]/40 bg-white/60 px-4 text-[13px] font-semibold text-[#c4520a] hover:bg-[#f2650f]/10 dark:bg-white/5 dark:text-[#ffc982]"
        >
          🎲 Tasodifiy mashq {exercises.some((e) => !(db.exerciseAttempts || []).some((a) => a.exerciseId === e.id)) ? '(hali ishlanmagan)' : ''}
        </button>
      ) : null}

      {exercises.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line/80 p-10 text-center text-[14px] text-ink-muted dark:border-white/10 dark:text-stone-400">
          Bu bo‘limda hozircha mashq yo‘q. Ustoz mashqlarni nashr qilgach, shu yerda chiqadi.
        </div>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {exercises.map((e) => {
            const mine = (db.exerciseAttempts || []).filter((a) => a.exerciseId === e.id);
            const best = mine.reduce<ExerciseAttempt | null>((top, a) => (!top || (a.maxScore ? a.score / a.maxScore : 0) > (top.maxScore ? top.score / top.maxScore : 0) ? a : top), null);
            return (
              <li key={e.id}>
                <button
                  onClick={() => setOpenId(e.id)}
                  className="flex w-full flex-col gap-2 rounded-3xl border border-line/80 bg-white/80 p-5 text-left transition-transform hover:-translate-y-0.5 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="rounded-full bg-ink/[0.06] px-2.5 py-0.5 text-[11px] font-bold text-ink-muted dark:bg-white/10 dark:text-stone-300">{e.level}</span>
                    <span className="text-[12px] text-ink-muted dark:text-stone-400">{e.questions.length} ta savol</span>
                  </div>
                  <span className="text-[16px] font-bold text-ink dark:text-white">{e.title}</span>
                  {e.instructions ? <span className="text-[13px] text-ink-muted dark:text-stone-400">{e.instructions}</span> : null}
                  <span className="mt-1 text-[12px] font-semibold text-ember-700 dark:text-ember-300">
                    {best ? (best.maxScore > 0 ? `Eng yaxshi natija: ${best.score}/${best.maxScore} · ${mine.length} marta` : `Topshirilgan · ${mine.length} marta`) : 'Hali topshirilmagan'}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

const ExerciseAudio: React.FC<{ src: string }> = ({ src }) => {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const offline = typeof navigator !== 'undefined' && navigator.onLine === false;

  useEffect(() => {
    const recover = () => {
      if (state !== 'error') return;
      setAttempt((value) => value + 1);
    };
    window.addEventListener('online', recover);
    return () => window.removeEventListener('online', recover);
  }, [state]);

  const retry = () => {
    setState('loading');
    setAttempt((value) => value + 1);
  };

  return (
    <div className="liquid-glass rounded-3xl p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-700 dark:text-violet-300">
            <Headphones className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-bold text-ink dark:text-white">Listening audio</div>
            <div aria-live="polite" className="text-[11.5px] text-ink-muted dark:text-stone-400">
              {state === 'loading' ? 'Audio tayyorlanmoqda…' : state === 'ready' ? 'Tinglashga tayyor' : offline ? 'Internet aloqasi uzilgan' : 'Audio yuklanmadi'}
            </div>
          </div>
        </div>
        {state === 'loading' ? <Loader2 aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin text-violet-600" /> : null}
      </div>
      <audio
        key={`${src}:${attempt}`}
        controls
        controlsList="nodownload"
        preload="metadata"
        src={src}
        onCanPlay={() => setState('ready')}
        onError={() => setState('error')}
        className="w-full"
        aria-label="Listening mashqi audiosi"
      >
        Brauzeringiz audioni qo‘llamaydi.
      </audio>
      {state === 'error' ? (
        <div role="alert" className="mt-3 flex flex-col gap-2 rounded-2xl border border-rose-500/20 bg-rose-500/[0.06] p-3 text-[12.5px] text-rose-800 sm:flex-row sm:items-center sm:justify-between dark:text-rose-200">
          <span className="flex items-center gap-2">
            {offline ? <WifiOff className="h-4 w-4 shrink-0" /> : null}
            {offline ? 'Internet qaytgach audio avtomatik qayta yuklanadi.' : 'Havola vaqtincha ishlamayapti. Qayta urinib ko‘ring.'}
          </span>
          <button type="button" onClick={retry} className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 rounded-full border border-rose-500/30 px-4 font-semibold hover:bg-rose-500/10">
            <RotateCw className="h-3.5 w-3.5" /> Qayta urinish
          </button>
        </div>
      ) : null}
    </div>
  );
};

const ExercisePlayer: React.FC<{
  exercise: Exercise;
  draftOwnerId: string;
  attempts: ExerciseAttempt[];
  onBack: () => void;
  onSubmitted: () => Promise<void> | void;
}> = ({ exercise, draftOwnerId, attempts, onBack, onSubmitted }) => {
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [draftReady, setDraftReady] = useState(false);
  const [draftStatus, setDraftStatus] = useState<'idle' | 'restored' | 'saving' | 'saved' | 'unavailable' | 'submitted'>('idle');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ attempt: ExerciseAttempt; results: any[] } | null>(null);
  const [aiState, setAiState] = useState<Record<string, { busy: boolean; text?: string; error?: string }>>({});
  const aiRequests = useRef<Record<string, AbortController>>({});
  const storageKey = useMemo(() => exerciseDraftKey(draftOwnerId, exercise.id), [draftOwnerId, exercise.id]);

  useEffect(() => () => {
    Object.values(aiRequests.current).forEach((controller) => controller.abort());
    aiRequests.current = {};
  }, []);

  useEffect(() => {
    let restored: Record<string, string | number> = {};
    let status: typeof draftStatus = 'idle';
    try {
      restored = parseExerciseDraft(window.localStorage.getItem(storageKey), exercise.questions);
      if (Object.keys(restored).length) status = 'restored';
    } catch {
      status = 'unavailable';
    }
    const timer = window.setTimeout(() => {
      if (Object.keys(restored).length) setAnswers(restored);
      setDraftStatus(status);
      setDraftReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [exercise.questions, storageKey]);

  useEffect(() => {
    if (!draftReady || result || Object.keys(answers).length === 0) return;
    const statusTimer = window.setTimeout(() => setDraftStatus('saving'), 0);
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(storageKey, serializeExerciseDraft(answers));
        setDraftStatus('saved');
      } catch {
        setDraftStatus('unavailable');
      }
    }, 350);
    return () => {
      window.clearTimeout(statusTimer);
      window.clearTimeout(timer);
    };
  }, [answers, draftReady, result, storageKey]);

  const unanswered = exercise.questions.filter((q) => answers[q.id] === undefined || answers[q.id] === '').length;
  const answered = exercise.questions.length - unanswered;
  const progress = result ? 100 : Math.round((answered / Math.max(1, exercise.questions.length)) * 100);
  const skillMeta = SKILLS.find((item) => item.id === exercise.skill) ?? SKILLS[0];
  const SkillIcon = skillMeta.icon;

  const submit = async () => {
    if (unanswered > 0) {
      setError(`Hali javob berilmagan savollar bor: ${unanswered} ta.`);
      return;
    }
    setBusy(true);
    setError('');
    try {
      const res = await api.submitExercise(exercise.id, answers);
      if (!res.success) {
        setError(res.message || 'Javoblarni yuborib bo‘lmadi. Qayta urinib ko‘ring.');
        return;
      }
      setResult({ attempt: res.attempt, results: res.results });
      try {
        window.localStorage.removeItem(storageKey);
        setDraftStatus('submitted');
      } catch {
        setDraftStatus('unavailable');
      }
    } catch {
      setError('Server bilan bog‘lanib bo‘lmadi.');
    } finally {
      setBusy(false);
    }
  };

  /** Asks Edubek to explain a wrong answer in plain words. */
  const explainWithAi = async (q: ExerciseQuestion, given: unknown, expected: unknown) => {
    setAiState((s) => ({ ...s, [q.id]: { busy: true } }));
    try {
      const shown = (v: unknown) => (q.type === 'mcq' && v !== undefined && v !== null && v !== '' ? (q.options || [])[Number(v)] ?? String(v) : String(v ?? ''));
      const prompt = `Savol: ${q.prompt}\nMening javobim: ${shown(given) || '(javob berilmagan)'}\nTo‘g‘ri javob: ${shown(expected)}\nNega mening javobim noto‘g‘ri? Qisqa va sodda tushuntiring.`;
      const res = await api.explainLessonWithAi(prompt);
      setAiState((s) => ({ ...s, [q.id]: res?.success && res.reply ? { busy: false, text: res.reply } : { busy: false, error: res?.message || 'AI tushuntira olmadi.' } }));
    } catch {
      setAiState((s) => ({ ...s, [q.id]: { busy: false, error: 'Server bilan bog‘lanib bo‘lmadi.' } }));
    }
  };

  const checkWithAi = async (q: ExerciseQuestion) => {
    const text = String(answers[q.id] || '').trim();
    const minimumWords = exercise.skill === 'writing' ? 30 : 10;
    if (text.split(/\s+/).filter(Boolean).length < minimumWords) {
      setAiState((s) => ({ ...s, [q.id]: { busy: false, error: `AI tekshiruvi uchun kamida ${minimumWords} so‘z yozing.` } }));
      return;
    }
    aiRequests.current[q.id]?.abort();
    const controller = new AbortController();
    aiRequests.current[q.id] = controller;
    setAiState((s) => ({ ...s, [q.id]: { busy: true } }));
    try {
      const res =
        exercise.skill === 'writing'
          ? await api.gradeWritingWithAI(text, `${exercise.instructions}\n${q.prompt}`, 'task2', undefined, controller.signal)
          : await api.evaluateSpeakingWithAI(text, q.prompt, 2, 60, undefined, controller.signal);
      if (!res.success) {
        setAiState((s) => ({ ...s, [q.id]: { busy: false, error: res.message || 'AI baholay olmadi.' } }));
        return;
      }
      const ev = res.evaluation || {};
      const dimensions = exercise.skill === 'writing'
        ? [
            ev.taskAchievementScore ? `Vazifa: ${ev.taskAchievementScore}` : '',
            ev.coherenceScore ? `Mantiq: ${ev.coherenceScore}` : '',
            ev.lexicalScore ? `Lug‘at: ${ev.lexicalScore}` : '',
            ev.grammarScore ? `Grammatika: ${ev.grammarScore}` : ''
          ]
        : [
            ev.fluencyScore ? `Ravonlik: ${ev.fluencyScore}` : '',
            ev.lexicalScore ? `Lug‘at: ${ev.lexicalScore}` : '',
            ev.grammarScore ? `Grammatika: ${ev.grammarScore}` : ''
          ];
      const summary = [
        ev.overallBand ? `Taxminiy baho: ${ev.overallBand}` : '',
        dimensions.filter(Boolean).join(' · '),
        typeof ev.feedback === 'string' ? ev.feedback : '',
        exercise.skill === 'speaking' && typeof ev.pronunciationNote === 'string' ? ev.pronunciationNote : ''
      ]
        .filter(Boolean)
        .join('\n');
      setAiState((s) => ({ ...s, [q.id]: { busy: false, text: summary || 'Izoh olinmadi.' } }));
    } catch {
      setAiState((s) => ({
        ...s,
        [q.id]: controller.signal.aborted
          ? { busy: false, error: 'AI tekshiruvi to‘xtatildi. Tayyor bo‘lganda qayta urinishingiz mumkin.' }
          : { busy: false, error: 'Server bilan bog‘lanib bo‘lmadi.' }
      }));
    } finally {
      if (aiRequests.current[q.id] === controller) delete aiRequests.current[q.id];
    }
  };

  const cancelAiReview = (questionId: string) => {
    aiRequests.current[questionId]?.abort();
  };

  const resultFor = (id: string) => result?.results.find((r) => r.questionId === id);
  const visibleAttempts = result
    ? [result.attempt, ...attempts.filter((attempt) => attempt.id !== result.attempt.id)]
    : attempts;

  const leaveExercise = () => {
    // Refresh the wider dashboard only when leaving. Refreshing immediately after a
    // successful submit can replace this screen before its confirmation is announced.
    void Promise.resolve(onSubmitted()).catch(() => undefined);
    onBack();
  };

  return (
    <section className="mx-auto max-w-3xl space-y-6 px-4 py-6">
      <button onClick={leaveExercise} className="inline-flex items-center gap-2 text-[13px] font-semibold text-ink-muted hover:text-ink dark:text-stone-300">
        <ArrowLeft className="h-4 w-4" /> Mashqlar ro‘yxati
      </button>

      <header className="liquid-glass relative isolate overflow-hidden rounded-[2rem] border border-white/50 p-5 shadow-[0_24px_80px_-48px_rgba(18,32,66,0.7)] sm:p-7 dark:border-white/10">
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 -z-10 h-52 w-52 rounded-full bg-[radial-gradient(circle,rgba(242,101,15,0.24),transparent_68%)] blur-2xl" />
        <div className="flex items-start gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[1.15rem] border border-white/70 bg-white/70 text-ember-700 shadow-[0_12px_35px_-18px_rgba(242,101,15,0.9)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.07] dark:text-ember-300">
            <SkillIcon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-ember-700 dark:text-ember-300">
              {skillMeta.label} · {exercise.level}
            </span>
            <h1 className="mt-1 text-balance font-display text-2xl font-extrabold tracking-[-0.025em] text-ink dark:text-white sm:text-[1.75rem]">{exercise.title}</h1>
            {exercise.instructions ? <p className="mt-2 max-w-2xl text-[14px] leading-relaxed text-ink-muted dark:text-stone-400">{exercise.instructions}</p> : null}
          </div>
        </div>

        <div className="mt-5 grid gap-3 rounded-2xl border border-white/60 bg-white/55 p-3.5 backdrop-blur-xl sm:grid-cols-[1fr_auto] sm:items-center dark:border-white/10 dark:bg-black/10">
          <div>
            <div className="mb-2 flex items-center justify-between gap-3 text-[11.5px] font-semibold text-ink-muted dark:text-stone-300">
              <span>{result ? 'Mashq topshirildi' : `${answered}/${exercise.questions.length} javob tayyor`}</span>
              <span className="tabular-nums text-ink dark:text-white">{progress}%</span>
            </div>
            <div
              role="progressbar"
              aria-label="Mashq bajarilishi"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={progress}
              className="h-2 overflow-hidden rounded-full bg-ink/10 dark:bg-white/10"
            >
              <div className="h-full rounded-full bg-gradient-to-r from-[#f2650f] via-[#ff9148] to-[#ffc46b] transition-[width] duration-500 motion-reduce:transition-none" style={{ width: `${progress}%` }} />
            </div>
          </div>
          <p aria-live="polite" className="max-w-sm text-[11.5px] leading-relaxed text-ink-muted dark:text-stone-400">
            {draftStatus === 'restored' ? 'Oldingi javoblaringiz tiklandi.' :
              draftStatus === 'saving' ? 'Javoblar saqlanmoqda…' :
              draftStatus === 'saved' ? 'Javoblar ushbu qurilmada avtomatik saqlandi.' :
              draftStatus === 'unavailable' ? 'Brauzer xotirasi yopiq: javoblar faqat shu sahifa ochiq turganda saqlanadi.' :
              draftStatus === 'submitted' ? 'Topshirildi · vaqtinchalik nusxa tozalandi.' :
              'Javoblar yozganingiz sari avtomatik saqlanadi.'}
          </p>
        </div>
      </header>

      {exercise.audioUrl ? <ExerciseAudio src={exercise.audioUrl} /> : exercise.skill === 'listening' ? (
        <div role="status" className="flex items-start gap-3 rounded-3xl border border-amber-500/25 bg-amber-500/[0.07] p-4 text-[13px] text-amber-900 dark:text-amber-200">
          <Headphones className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Bu mashq uchun audio hali biriktirilmagan. Ustoz audio qo‘shgach tinglash mumkin bo‘ladi.</span>
        </div>
      ) : null}

      {exercise.passage && (exercise.skill === 'reading' || exercise.skill === 'grammar' || exercise.skill === 'translation') ? (
        <article className="whitespace-pre-line rounded-3xl border border-line/80 bg-white/80 p-6 text-[15px] leading-relaxed text-ink dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-200">
          {exercise.skill !== 'reading' ? (
            <div className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-ember-700 dark:text-ember-300">
              {exercise.skill === 'grammar' ? 'Qoida va kontekst' : 'Tarjima uchun matn'}
            </div>
          ) : null}
          {exercise.passage}
        </article>
      ) : null}

      <ol className="space-y-5">
        {exercise.questions.map((q, index) => {
          const r = resultFor(q.id);
          return (
            <li key={q.id} className="liquid-glass group space-y-3 rounded-3xl border border-white/60 bg-white/70 p-5 shadow-[0_18px_55px_-42px_rgba(18,32,66,0.75)] transition-[border-color,transform] duration-300 hover:-translate-y-0.5 hover:border-ember-500/30 motion-reduce:transform-none dark:border-white/10 dark:bg-white/[0.035]">
              <p className="text-[15px] font-semibold text-ink dark:text-white">
                <span className="mr-2 text-ink-muted">{index + 1}.</span>
                {q.prompt}
              </p>

              {q.type === 'mcq' ? (
                <div role="radiogroup" aria-label={`${index + 1}-savol variantlari`} className="grid gap-2">
                  {(q.options || []).map((opt, i) => {
                    const selected = answers[q.id] === i;
                    const showState = !!r;
                    const isRight = showState && r.expected === i;
                    return (
                      <button
                        key={i}
                        role="radio"
                        aria-checked={selected}
                        disabled={!!result}
                        onClick={() => setAnswers((a) => ({ ...a, [q.id]: i }))}
                        className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 text-left text-[14px] transition-colors ${
                          isRight
                            ? 'border-emerald-500/60 bg-emerald-500/10'
                            : selected
                              ? 'border-ember-500/60 bg-ember-500/10'
                              : 'border-line/80 hover:border-ink/30 dark:border-white/10'
                        }`}
                      >
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-line text-[11px] font-bold">
                          {String.fromCharCode(65 + i)}
                        </span>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {q.type === 'gap' ? (
                <input
                  value={String(answers[q.id] ?? '')}
                  disabled={!!result}
                  onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                  aria-label={`${index + 1}-savol javobi`}
                  placeholder="Javobni yozing"
                  className="h-11 w-full rounded-full border border-line/80 bg-white px-4 text-[14px] text-ink outline-none focus:border-ember-500/60 dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              ) : null}

              {q.type === 'short' ? (
                <div className="space-y-2">
                  <textarea
                    value={String(answers[q.id] ?? '')}
                    disabled={!!result}
                    onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    aria-label={`${index + 1}-savol javobi`}
                    rows={exercise.skill === 'writing' ? 8 : 4}
                    maxLength={3000}
                    placeholder={exercise.skill === 'speaking' ? 'Javobingizni yozing (nutqingizni matnga o‘giring)' : exercise.skill === 'translation' ? 'Tarjimangizni yozing' : 'Javobingizni yozing'}
                    className="w-full rounded-2xl border border-line/80 bg-white px-4 py-3 text-[14px] leading-relaxed text-ink outline-none focus:border-ember-500/60 dark:border-white/10 dark:bg-white/5 dark:text-white"
                  />
                  {(exercise.skill === 'writing' || exercise.skill === 'speaking') && (!result || (r && !r.graded)) ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => checkWithAi(q)}
                        disabled={aiState[q.id]?.busy}
                        aria-describedby={`ai-review-${q.id}`}
                        className="inline-flex min-h-10 items-center gap-2 rounded-full border border-ink/20 px-4 py-2 text-[13px] font-semibold text-ink hover:bg-ink/[0.04] disabled:opacity-60 dark:border-white/20 dark:text-white"
                      >
                        {aiState[q.id]?.busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                        {aiState[q.id]?.busy ? 'AI tekshirmoqda…' : aiState[q.id]?.error ? 'AI bilan qayta tekshirish' : 'AI bilan tekshirish'}
                      </button>
                      {aiState[q.id]?.busy ? (
                        <button
                          type="button"
                          onClick={() => cancelAiReview(q.id)}
                          className="inline-flex min-h-10 items-center gap-2 rounded-full border border-rose-500/30 px-4 py-2 text-[13px] font-semibold text-rose-700 hover:bg-rose-500/10 dark:text-rose-300"
                          aria-label="AI tekshiruvini to‘xtatish"
                        >
                          <XCircle className="h-4 w-4" /> To‘xtatish
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                  {aiState[q.id]?.text ? (
                    <p id={`ai-review-${q.id}`} role="status" className="whitespace-pre-line rounded-2xl bg-ink/[0.04] p-3 text-[13px] leading-relaxed text-ink dark:bg-white/[0.06] dark:text-stone-200">{aiState[q.id].text}</p>
                  ) : null}
                  {aiState[q.id]?.error ? <p id={`ai-review-${q.id}`} role="alert" className="text-[13px] text-rose-700 dark:text-rose-300">{aiState[q.id].error}</p> : null}
                </div>
              ) : null}

              {r ? (
                <div className="space-y-1 rounded-2xl bg-ink/[0.03] p-3 text-[13px] dark:bg-white/[0.04]">
                  <div className={`flex items-center gap-2 font-semibold ${r.graded ? (r.correct ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300') : 'text-ink-muted'}`}>
                    {r.graded ? (r.correct ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />) : null}
                    {r.graded ? (r.correct ? 'To‘g‘ri' : 'Noto‘g‘ri') : 'Baholanmagan (AI tekshiruvi uchun)'}
                  </div>
                  {r.graded && !r.correct && r.expected !== undefined && r.expected !== null ? (
                    <div className="text-ink-muted dark:text-stone-400">
                      To‘g‘ri javob: <span className="font-semibold text-ink dark:text-white">{q.type === 'mcq' ? (q.options || [])[Number(r.expected)] : String(r.expected)}</span>
                    </div>
                  ) : null}
                  {r.explanation ? <div className="text-ink-muted dark:text-stone-400">{r.explanation}</div> : null}
                  {r.graded && !r.correct ? (
                    <div className="pt-1">
                      <button type="button" onClick={() => explainWithAi(q, answers[q.id], r.expected)} disabled={aiState[q.id]?.busy} className="inline-flex h-9 items-center gap-2 rounded-full border border-[#f2650f]/40 px-4 text-[12.5px] font-semibold text-[#c4520a] hover:bg-[#f2650f]/10 disabled:opacity-60 dark:text-[#ffc982]">
                        {aiState[q.id]?.busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null} AI tushuntirsin
                      </button>
                      {aiState[q.id]?.text ? <p className="mt-2 whitespace-pre-line rounded-2xl bg-ink/[0.04] p-3 text-[13px] leading-relaxed text-ink dark:bg-white/[0.06] dark:text-stone-200">{aiState[q.id].text}</p> : null}
                      {aiState[q.id]?.error ? <p className="mt-2 text-[13px] text-rose-700 dark:text-rose-300">{aiState[q.id].error}</p> : null}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>

      {exercise.skill === 'listening' && result && exercise.passage ? (
        <article className="whitespace-pre-line rounded-3xl border border-line/80 bg-white/80 p-6 text-[14px] leading-relaxed text-ink-muted dark:border-white/10 dark:bg-white/[0.03] dark:text-stone-400">
          <div className="mb-2 text-[12px] font-bold uppercase tracking-[0.12em]">Matn (transkript)</div>
          {exercise.passage}
        </article>
      ) : null}

      {result ? (
        <div className="rounded-3xl border border-ember-500/30 bg-ember-500/10 p-5 text-[15px] font-semibold text-ink dark:text-white">
          {result.attempt.maxScore > 0
            ? `Natija: ${result.attempt.score} / ${result.attempt.maxScore} (avtomatik baholangan savollar)`
            : 'Javobingiz qabul qilindi.'}
          {result.results.some((r) => !r.graded) ? (
            <span className="mt-1 block text-[13px] font-normal text-ink-muted dark:text-stone-400">Yozma javoblar ustoz tomonidan ko‘rib chiqiladi. Har bir javob ostidagi tugma bilan AI taxminiy izohini hozir ham olishingiz mumkin.</span>
          ) : null}
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[13px] text-ink-muted dark:text-stone-400">
            {unanswered > 0 ? `${unanswered} ta savolga hali javob berilmagan` : 'Hammasi to‘ldirildi'}
          </span>
          <button
            onClick={submit}
            disabled={busy}
            className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#ffa149] to-[#f2650f] px-7 text-[14px] font-semibold text-white shadow-[0_18px_40px_-14px_rgba(242,101,15,0.8)] disabled:opacity-60"
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Javoblarni yuborish
          </button>
        </div>
      )}
      {error ? <p role="alert" className="text-[13px] text-rose-700 dark:text-rose-300">{error}</p> : null}

      {visibleAttempts.length > 0 ? (
        <div className="space-y-2">
          <h2 className="text-[13px] font-bold uppercase tracking-[0.12em] text-ink-muted dark:text-stone-400">Mening urinishlarim</h2>
          <ul className="space-y-1 text-[13px] text-ink-muted dark:text-stone-400">
            {visibleAttempts.slice(0, 10).map((a) => (
              <li key={a.id}>
                {new Date(a.createdAt).toLocaleString('uz-UZ')} — {a.maxScore > 0 ? `${a.score}/${a.maxScore}` : 'ko‘rib chiqish kutilmoqda'}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
};
