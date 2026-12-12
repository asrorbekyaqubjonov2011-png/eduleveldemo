import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { ByteLruCache } from './byteLru';

describe('ByteLruCache', () => {
  test('evicts by bytes and refreshes a hit before eviction', () => {
    const cache = new ByteLruCache(3, 7, 5);
    cache.set('a', Buffer.alloc(3));
    cache.set('b', Buffer.alloc(3));
    assert.equal(cache.get('a')?.byteLength, 3);
    cache.set('c', Buffer.alloc(3));
    assert.equal(cache.get('b'), undefined);
    assert.equal(cache.get('a')?.byteLength, 3);
    assert.deepEqual(cache.stats(), { entries: 2, bytes: 6 });
  });

  test('does not retain a single oversized audio response', () => {
    const cache = new ByteLruCache(10, 100, 20);
    assert.equal(cache.set('large', Buffer.alloc(21)), false);
    assert.deepEqual(cache.stats(), { entries: 0, bytes: 0 });
  });

  test('replacing an entry keeps byte accounting exact', () => {
    const cache = new ByteLruCache(2, 10, 10);
    cache.set('voice', Buffer.alloc(7));
    cache.set('voice', Buffer.alloc(4));
    assert.deepEqual(cache.stats(), { entries: 1, bytes: 4 });
  });
});
