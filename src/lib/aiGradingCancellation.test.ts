import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateSpeakingWithAi, gradeWritingEssayWithAi, ownerAssistantReply, type UniversalAiCallOptions } from './universalAi';

test('writing grader forwards caller cancellation to the provider executor', async () => {
  const controller = new AbortController();
  let received: AbortSignal | undefined;
  const execute = async (options: UniversalAiCallOptions) => {
    received = options.signal;
    return JSON.stringify({ overallBand: 6.5 });
  };

  await gradeWritingEssayWithAi({
    essayText: 'A sufficiently long fixture essay for the signal contract.',
    taskPrompt: 'Discuss a useful daily learning routine.',
    signal: controller.signal
  }, execute);

  assert.equal(received, controller.signal);
  controller.abort();
  assert.equal(received?.aborted, true);
});

test('speaking grader forwards caller cancellation to the provider executor', async () => {
  const controller = new AbortController();
  let received: AbortSignal | undefined;
  const execute = async (options: UniversalAiCallOptions) => {
    received = options.signal;
    return JSON.stringify({ overallBand: 6, fluencyScore: 6 });
  };

  await evaluateSpeakingWithAi({
    transcript: 'This fixture transcript contains enough words for a speaking response.',
    topicPrompt: 'Describe a useful habit.',
    part: 2,
    signal: controller.signal
  }, execute);

  assert.equal(received, controller.signal);
});

test('owner assistant forwards browser cancellation to the provider executor', async () => {
  const controller = new AbortController();
  let received: AbortSignal | undefined;
  const execute = async (options: UniversalAiCallOptions) => {
    received = options.signal;
    return 'Fixture owner answer';
  };

  const answer = await ownerAssistantReply({
    question: 'Bugun nimaga e’tibor berish kerak?',
    summary: 'O‘quvchilar soni: 3',
    signal: controller.signal
  }, execute);

  assert.equal(answer, 'Fixture owner answer');
  assert.equal(received, controller.signal);
  controller.abort();
  assert.equal(received?.aborted, true);
});
