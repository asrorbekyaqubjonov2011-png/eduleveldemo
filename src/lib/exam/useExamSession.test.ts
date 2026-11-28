import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createExamSaveQueue, guestKey } from './useExamSession';

test('guest exam identity stays stable when browser storage is unavailable', () => {
  const original = globalThis.localStorage;
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem() { throw new Error('Storage unavailable'); },
      setItem() { throw new Error('Storage unavailable'); }
    }
  });
  try {
    const first = guestKey();
    assert.ok(first.length >= 8);
    assert.equal(guestKey(), first);
  } finally {
    Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: original });
  }
});

test('exam saves keep answer order when an earlier network request is slow or fails', async () => {
  const enqueue = createExamSaveQueue();
  const events: string[] = [];
  let releaseFirst!: () => void;
  const firstGate = new Promise<void>((resolve) => { releaseFirst = resolve; });
  const first = enqueue(async () => {
    events.push('first-start');
    await firstGate;
    events.push('first-end');
    throw new Error('temporary outage');
  });
  const second = enqueue(async () => { events.push('second-saved'); });
  await Promise.resolve();
  assert.deepEqual(events, ['first-start']);
  releaseFirst();
  await assert.rejects(first, /temporary outage/);
  await second;
  assert.deepEqual(events, ['first-start', 'first-end', 'second-saved']);
});
