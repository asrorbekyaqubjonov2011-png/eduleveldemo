import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { exerciseDraftKey, parseExerciseDraft, serializeExerciseDraft } from './exerciseDraft';
import type { ExerciseQuestion } from '../types';

const questions: ExerciseQuestion[] = [
  { id: 'q1', type: 'mcq', prompt: 'Choose', options: ['A', 'B'], correct: 0 },
  { id: 'q2', type: 'gap', prompt: 'I ___ here.', correct: 'live' },
  { id: 'q3', type: 'short', prompt: 'Translate' },
];

describe('exercise draft persistence', () => {
  test('round-trips only answers belonging to the current exercise', () => {
    const now = Date.UTC(2026, 11, 2);
    const raw = serializeExerciseDraft({ q1: 1, q2: 'live', q3: 'Tarjima', foreign: 'secret' }, now);
    assert.deepEqual(parseExerciseDraft(raw, questions, now + 1000), { q1: 1, q2: 'live', q3: 'Tarjima' });
  });

  test('rejects malformed, out-of-range and expired browser data', () => {
    const now = Date.UTC(2026, 11, 2);
    assert.deepEqual(parseExerciseDraft(JSON.stringify({ updatedAt: now, answers: { q1: 8, q2: 3, q3: 'x'.repeat(3001) } }), questions, now), {});
    assert.deepEqual(parseExerciseDraft(serializeExerciseDraft({ q1: 0 }, now - 8 * 24 * 60 * 60 * 1000), questions, now), {});
    assert.deepEqual(parseExerciseDraft('{bad json', questions, now), {});
  });

  test('scopes keys by user and exercise', () => {
    assert.equal(exerciseDraftKey('student/1', 'exercise:2'), 'edulevel:exercise-draft:v1:student%2F1:exercise%3A2');
  });
});
