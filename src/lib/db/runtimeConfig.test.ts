import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { databaseRuntimeConfig } from './runtimeConfig';

describe('databaseRuntimeConfig', () => {
  test('keeps memory-safe free-instance defaults and spare connections', () => {
    assert.deepEqual(databaseRuntimeConfig({}), {
      poolMax: 8,
      activeRequests: 3,
      queueLimit: 32,
      queueWaitMs: 2500,
      connectionTimeoutMs: 10000,
      idleTimeoutMs: 30000,
      statementTimeoutMs: 15000,
      queryTimeoutMs: 20000
    });
  });

  test('clamps active snapshots below pool capacity', () => {
    const cfg = databaseRuntimeConfig({ DB_POOL_MAX: '6', DB_ACTIVE_REQUESTS: '12' });
    assert.equal(cfg.poolMax, 6);
    assert.equal(cfg.activeRequests, 3);
  });

  test('invalid or dangerous values fall back instead of disabling limits', () => {
    const cfg = databaseRuntimeConfig({
      DB_POOL_MAX: '1000',
      DB_REQUEST_QUEUE_LIMIT: '-1',
      DB_REQUEST_QUEUE_WAIT_MS: 'forever',
      DB_STATEMENT_TIMEOUT_MS: '0'
    });
    assert.equal(cfg.poolMax, 8);
    assert.equal(cfg.queueLimit, 32);
    assert.equal(cfg.queueWaitMs, 2500);
    assert.equal(cfg.statementTimeoutMs, 15000);
  });
});
