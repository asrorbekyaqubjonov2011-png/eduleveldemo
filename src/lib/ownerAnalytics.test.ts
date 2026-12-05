import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { buildOwnerActivitySeries, type OwnerActivityRecord } from './ownerAnalytics';

const now = Date.parse('2026-12-02T12:00:00.000Z');
const records: OwnerActivityRecord[] = [
  { userId: 'u1', at: '2026-12-02T06:00:00.000Z', kind: 'test', track: 'ielts' },
  { userId: 'u1', at: '2026-12-02T07:00:00.000Z', kind: 'exercise', track: 'ielts' },
  { userId: 'u2', at: '2026-12-02T08:00:00.000Z', kind: 'lesson', track: 'general' },
  { userId: 'u3', at: '2026-11-26T18:30:00.000Z', kind: 'test', track: 'cefr' },
  { userId: 'future', at: '2026-12-03T08:00:00.000Z', kind: 'test', track: 'ielts' },
  { userId: 'invalid', at: 'not-a-date', kind: 'test', track: 'ielts' }
];

describe('owner activity analytics', () => {
  test('zero-fills the selected range and counts each active learner once per day', () => {
    const series = buildOwnerActivitySeries(records, 7, now);
    assert.equal(series.length, 7);
    assert.deepEqual(series.at(-1), { day: '2026-12-02', label: '12-02', activeUsers: 2, testsSolved: 2, lessonsWatched: 1 });
    assert.deepEqual(series[0], { day: '2026-11-26', label: '11-26', activeUsers: 1, testsSolved: 1, lessonsWatched: 0 });
  });

  test('applies the learning-track filter without relabelling historical events', () => {
    const series = buildOwnerActivitySeries(records, 7, now, 'ielts');
    assert.equal(series.reduce((sum, day) => sum + day.activeUsers, 0), 1);
    assert.deepEqual(series.at(-1), { day: '2026-12-02', label: '12-02', activeUsers: 1, testsSolved: 2, lessonsWatched: 0 });
  });

  test('returns the exact 30 and 90 day ranges', () => {
    assert.equal(buildOwnerActivitySeries([], 30, now).length, 30);
    assert.equal(buildOwnerActivitySeries([], 90, now).length, 90);
  });
});

