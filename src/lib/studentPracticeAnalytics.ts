import type { Exercise, ExerciseAttempt, ExerciseSkill } from '../types';

export const PRACTICE_SKILLS: ExerciseSkill[] = ['reading', 'listening', 'speaking', 'writing', 'grammar', 'translation'];

export interface PracticeAttemptView extends ExerciseAttempt {
  exercise: Exercise;
}

export function computePracticeAnalytics(
  exercises: Exercise[],
  attempts: ExerciseAttempt[],
  userId?: string,
) {
  const exerciseById = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const ownAttempts: PracticeAttemptView[] = attempts
    .filter((attempt) => !!userId && attempt.userId === userId)
    .flatMap((attempt) => {
      const exercise = exerciseById.get(attempt.exerciseId);
      return exercise ? [{ ...attempt, exercise }] : [];
    })
    .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  const graded = ownAttempts.filter((attempt) => attempt.maxScore > 0);
  const average = graded.length
    ? Math.round(graded.reduce((sum, attempt) => sum + (attempt.score / attempt.maxScore) * 100, 0) / graded.length)
    : null;
  const bySkill = PRACTICE_SKILLS.map((skill) => {
    const rows = ownAttempts.filter((attempt) => attempt.skill === skill);
    const scored = rows.filter((attempt) => attempt.maxScore > 0);
    return {
      skill,
      attempts: rows.length,
      best: scored.length ? Math.max(...scored.map((attempt) => Math.round((attempt.score / attempt.maxScore) * 100))) : null,
    };
  });
  return { attempts: ownAttempts, average, bySkill };
}
