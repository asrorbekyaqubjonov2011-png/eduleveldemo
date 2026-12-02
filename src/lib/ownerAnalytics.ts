import type { LearningTrack } from '../types';

export type OwnerActivityKind = 'test' | 'exercise' | 'lesson';

export interface OwnerActivityRecord {
  userId: string;
  at?: string;
  kind: OwnerActivityKind;
  track?: LearningTrack;
}

export interface OwnerActivityDay {
  day: string;
  label: string;
  activeUsers: number;
  testsSolved: number;
  lessonsWatched: number;
}

const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;

const dayKey = (timestamp: number) => new Date(timestamp + TASHKENT_OFFSET_MS).toISOString().slice(0, 10);

/**
 * Builds a zero-filled Tashkent-day activity series from stored events only.
 * Invalid, future and out-of-window events are ignored; a learner is counted
 * once per day even when they complete several activities.
 */
export function buildOwnerActivitySeries(
  records: OwnerActivityRecord[],
  days: 7 | 30 | 90,
  nowMs: number,
  selectedTrack: LearningTrack | 'all' = 'all'
): OwnerActivityDay[] {
  const today = dayKey(nowMs);
  const startMs = new Date(`${today}T00:00:00.000Z`).getTime() - TASHKENT_OFFSET_MS - (days - 1) * 86_400_000;
  const endMs = new Date(`${today}T00:00:00.000Z`).getTime() - TASHKENT_OFFSET_MS + 86_400_000;
  const byDay = new Map<string, OwnerActivityRecord[]>();

  for (const record of records) {
    if (selectedTrack !== 'all' && record.track !== selectedTrack) continue;
    const timestamp = record.at ? Date.parse(record.at) : Number.NaN;
    if (!Number.isFinite(timestamp) || timestamp < startMs || timestamp >= endMs || timestamp > nowMs) continue;
    const key = dayKey(timestamp);
    const bucket = byDay.get(key);
    if (bucket) bucket.push(record);
    else byDay.set(key, [record]);
  }

  return Array.from({ length: days }, (_, index) => {
    const timestamp = startMs + index * 86_400_000;
    const day = dayKey(timestamp);
    const entries = byDay.get(day) || [];
    return {
      day,
      label: day.slice(5),
      activeUsers: new Set(entries.map((entry) => entry.userId)).size,
      testsSolved: entries.filter((entry) => entry.kind === 'test' || entry.kind === 'exercise').length,
      lessonsWatched: entries.filter((entry) => entry.kind === 'lesson').length
    };
  });
}

