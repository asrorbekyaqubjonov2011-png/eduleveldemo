import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseAmount, splitTelegramText, stripHtml } from './telegramBot';

test('deposit accepts positive integer UZS and grouped Uzbek amounts', () => {
  for (const value of ['100000', '100 000', "100 000 so'm", '100\u00a0000 so‘m', '100000 UZS']) {
    assert.equal(parseAmount(value), 100000, value);
  }
});

test('deposit rejects unrelated numbers, decimals, negatives and ambiguous amounts', () => {
  for (const value of ['-100000', '10.5', '1,2', '100 20', '100000 ID 123', 'abc500', '0', '1000000000', '']) {
    assert.equal(parseAmount(value), null, value);
  }
});

test('plain fallback does not lose escaped angle brackets', () => {
  assert.equal(stripHtml('<b>English</b> &amp; 1 &lt; 2'), 'English & 1 < 2');
});

test('long Telegram text is split without losing content', () => {
  const source = Array.from({ length: 180 }, (_, i) => `Qator ${i}: foydali va tushunarli matn`).join('\n');
  const pages = splitTelegramText(source, 300);
  assert.ok(pages.length > 1);
  assert.ok(pages.every((page) => page.length <= 300));
  assert.equal(pages.join('\n'), source);
});
