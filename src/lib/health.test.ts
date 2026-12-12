import { afterEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildHealthPayload } from './health';

const originalRenderCommit = process.env.RENDER_GIT_COMMIT;
const originalGitCommit = process.env.GIT_COMMIT_SHA;

afterEach(() => {
  if (originalRenderCommit === undefined) delete process.env.RENDER_GIT_COMMIT;
  else process.env.RENDER_GIT_COMMIT = originalRenderCommit;
  if (originalGitCommit === undefined) delete process.env.GIT_COMMIT_SHA;
  else process.env.GIT_COMMIT_SHA = originalGitCommit;
});

describe('health payload', () => {
  it('returns a stable, bounded liveness response without environment secrets', () => {
    process.env.RENDER_GIT_COMMIT = '93793D77A39EA1D290C772077FBBBF8B2B93D710';
    const payload = buildHealthPayload(new Date('2026-12-05T12:00:00.000Z'), 42.9);

    assert.deepEqual(payload, {
      status: 'ok',
      service: 'edulevel',
      revision: '93793d77a39e',
      uptimeSeconds: 42,
      timestamp: '2026-12-05T12:00:00.000Z'
    });
    assert.doesNotMatch(JSON.stringify(payload), /DATABASE_URL/);
  });

  it('does not echo an invalid revision and clamps invalid uptime', () => {
    process.env.RENDER_GIT_COMMIT = 'not-a-commit secret';
    process.env.GIT_COMMIT_SHA = '';

    const payload = buildHealthPayload(new Date('2026-12-05T12:00:00.000Z'), Number.NaN);
    assert.equal(payload.revision, 'unknown');
    assert.equal(payload.uptimeSeconds, 0);
  });
});
