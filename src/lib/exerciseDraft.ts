import type { ExerciseQuestion } from '../types';

const MAX_DRAFT_AGE_MS = 7 * 24 * 60 * 60 * 1000;

export type ExerciseDraftAnswers = Record<string, string | number>;

export function exerciseDraftKey(userId: string, exerciseId: string) {
  return `edulevel:exercise-draft:v1:${encodeURIComponent(userId)}:${encodeURIComponent(exerciseId)}`;
}

/**
 * Treat browser storage as untrusted input. Old, foreign and malformed answers
 * are discarded before they reach the exercise UI.
 */
export function parseExerciseDraft(
  raw: string | null,
  questions: ExerciseQuestion[],
  now = Date.now(),
): ExerciseDraftAnswers {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as { updatedAt?: unknown; answers?: unknown };
    const updatedAt = Number(parsed?.updatedAt);
    if (!Number.isFinite(updatedAt) || updatedAt > now + 60_000 || now - updatedAt > MAX_DRAFT_AGE_MS) return {};
    if (!parsed.answers || typeof parsed.answers !== 'object' || Array.isArray(parsed.answers)) return {};
    const incoming = parsed.answers as Record<string, unknown>;
    const clean: ExerciseDraftAnswers = {};
    for (const question of questions) {
      const value = incoming[question.id];
      if (question.type === 'mcq') {
        if (Number.isInteger(value) && Number(value) >= 0 && Number(value) < (question.options || []).length) {
          clean[question.id] = Number(value);
        }
        continue;
      }
      if (typeof value === 'string' && value.length <= 3000) clean[question.id] = value;
    }
    return clean;
  } catch {
    return {};
  }
}

export function serializeExerciseDraft(answers: ExerciseDraftAnswers, now = Date.now()) {
  return JSON.stringify({ updatedAt: now, answers });
}
