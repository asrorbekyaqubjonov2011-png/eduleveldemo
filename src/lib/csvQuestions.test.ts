import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCsv, questionsFromCsv, questionsToCsv, type ParsedQuestion } from './csvQuestions';

describe('CSV question import', () => {
  test('round-trips commas, quotes and optional answers without data loss', () => {
    const questions: ParsedQuestion[] = [
      {
        prompt: 'Choose "a, b"',
        options: ['A, one', 'B "two"', 'C'],
        correctAnswerIndex: 1,
        explanation: 'Quoted: "yes"'
      },
      {
        prompt: 'Two options',
        options: ['True', 'False'],
        correctAnswerIndex: 0,
        explanation: ''
      }
    ];

    const restored = questionsFromCsv(questionsToCsv(questions));
    assert.deepEqual(restored.errors, []);
    assert.deepEqual(restored.questions, questions);
  });

  test('supports semicolon and tab files and reports invalid answer rows', () => {
    assert.deepEqual(parseCsv('savol;A;B;togri\nTest;Ha;Yo‘q;A')[1], ['Test', 'Ha', 'Yo‘q', 'A']);
    const parsed = questionsFromCsv('savol\tA\tB\tC\tD\tjavob\nTest\tHa\tYo‘q\t\t\tZ');
    assert.equal(parsed.questions.length, 0);
    assert.match(parsed.errors[0], /to‘g‘ri javob/);
  });
});
