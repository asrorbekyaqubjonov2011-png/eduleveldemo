import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { serializeCsv } from './csvDownload.ts';

describe('serializeCsv', () => {
  test('quotes commas, quotes and newlines without changing ordinary values', () => {
    assert.equal(serializeCsv([
      ['Name', 'Message'],
      ['Ali', 'Hello, "EduLevel"\nAgain']
    ]), '\uFEFFName,Message\r\nAli,"Hello, ""EduLevel""\nAgain"');
  });

  test('neutralises spreadsheet formulas after optional leading whitespace', () => {
    const csv = serializeCsv([
      ['=HYPERLINK("https://example.test")', '+1+1', '-2+2', '@SUM(1,2)'],
      ['  =cmd', '\t+cmd', 'safe@example.test', 42, -5]
    ]);

    assert.ok(csv.includes("'="));
    assert.ok(csv.includes("'+1+1"));
    assert.ok(csv.includes("'-2+2"));
    assert.ok(csv.includes("'@SUM"));
    assert.ok(csv.includes("'  =cmd"));
    assert.ok(csv.includes("'\t+cmd"));
    assert.ok(csv.includes('safe@example.test,42,-5'));
  });
});
