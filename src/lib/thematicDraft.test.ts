import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseThematicDraft, serializeThematicDraft, thematicDraftKey } from './thematicDraft';

const questions = [{ id: 'q1', options: ['a', 'b'] }, { id: 'q2', options: ['a', 'b', 'c'] }];
const now = Date.parse('2026-12-02T12:00:00.000Z');
const state = { answers: { q1: 1 }, currentQIndex: 1, submissionId: 'fixture-submission-1' };

describe('thematic quiz draft', () => {
  test('round-trips a scoped answer and submission id', () => {
    const raw = serializeThematicDraft('user-1', 'pack-1', state, now);
    assert.deepEqual(parseThematicDraft(raw, 'user-1', 'pack-1', questions, now), state);
    assert.notEqual(thematicDraftKey('user-1', 'pack-1'), thematicDraftKey('user-2', 'pack-1'));
  });

  test('rejects another user, another pack and expired data', () => {
    const raw = serializeThematicDraft('user-1', 'pack-1', state, now);
    assert.equal(parseThematicDraft(raw, 'user-2', 'pack-1', questions, now), null);
    assert.equal(parseThematicDraft(raw, 'user-1', 'pack-2', questions, now), null);
    assert.equal(parseThematicDraft(raw, 'user-1', 'pack-1', questions, now + 8 * 24 * 60 * 60 * 1000), null);
  });

  test('rejects unknown questions, invalid options and malformed submission ids', () => {
    const base = JSON.parse(serializeThematicDraft('user-1', 'pack-1', state, now));
    assert.equal(parseThematicDraft(JSON.stringify({ ...base, answers: { missing: 0 } }), 'user-1', 'pack-1', questions, now), null);
    assert.equal(parseThematicDraft(JSON.stringify({ ...base, answers: { q2: 3 } }), 'user-1', 'pack-1', questions, now), null);
    assert.equal(parseThematicDraft(JSON.stringify({ ...base, submissionId: '../bad' }), 'user-1', 'pack-1', questions, now), null);
  });
});

