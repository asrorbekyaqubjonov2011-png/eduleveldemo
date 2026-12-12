import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { computePracticeAnalytics } from './studentPracticeAnalytics';
import type { Exercise, ExerciseAttempt } from '../types';

const exercise = (id: string, skill: Exercise['skill']): Exercise => ({
  id, skill, track: 'general', level: 'B1', title: id, instructions: '', passage: '', audioUrl: '', questions: [],
  status: 'published', source: 'manual', createdAt: '2026-01-01T00:00:00.000Z', updatedAt: '2026-01-01T00:00:00.000Z',
});
const attempt = (id: string, userId: string, exerciseId: string, skill: ExerciseAttempt['skill'], score: number, maxScore: number, createdAt: string): ExerciseAttempt => ({
  id, userId, exerciseId, skill, score, maxScore, answers: {}, createdAt,
});

describe('student practice analytics', () => {
  test('isolates the student, sorts attempts and ignores deleted exercises', () => {
    const result = computePracticeAnalytics(
      [exercise('grammar', 'grammar')],
      [
        attempt('old', 'student-1', 'grammar', 'grammar', 1, 2, '2026-01-01T00:00:00.000Z'),
        attempt('new', 'student-1', 'grammar', 'grammar', 2, 2, '2026-01-02T00:00:00.000Z'),
        attempt('other-user', 'student-2', 'grammar', 'grammar', 2, 2, '2026-01-03T00:00:00.000Z'),
        attempt('deleted', 'student-1', 'missing', 'reading', 1, 1, '2026-01-04T00:00:00.000Z'),
      ],
      'student-1',
    );
    assert.deepEqual(result.attempts.map((row) => row.id), ['new', 'old']);
    assert.equal(result.average, 75);
  });

  test('reports best score per skill and keeps open answers out of averages', () => {
    const result = computePracticeAnalytics(
      [exercise('translation', 'translation'), exercise('writing', 'writing')],
      [
        attempt('translation-1', 'student-1', 'translation', 'translation', 1, 2, '2026-01-01T00:00:00.000Z'),
        attempt('translation-2', 'student-1', 'translation', 'translation', 2, 2, '2026-01-02T00:00:00.000Z'),
        attempt('writing-1', 'student-1', 'writing', 'writing', 0, 0, '2026-01-03T00:00:00.000Z'),
      ],
      'student-1',
    );
    assert.equal(result.average, 75);
    assert.deepEqual(result.bySkill.find((row) => row.skill === 'translation'), { skill: 'translation', attempts: 2, best: 100 });
    assert.deepEqual(result.bySkill.find((row) => row.skill === 'writing'), { skill: 'writing', attempts: 1, best: null });
  });
});
