import { test } from 'node:test';
import assert from 'node:assert/strict';
import { safeExternalHttps, telegramHref } from './safeUrl';

test('external links allow canonical HTTPS without embedded credentials', () => {
  assert.equal(safeExternalHttps('https://example.com/live'), 'https://example.com/live');
  assert.equal(safeExternalHttps('http://example.com/live'), null);
  assert.equal(safeExternalHttps('javascript:alert(1)'), null);
  assert.equal(safeExternalHttps('https://user:pass@example.com/live'), null);
});

test('Telegram links normalize handles and reject unrelated hosts', () => {
  assert.equal(telegramHref('@edulevel_english'), 'https://t.me/edulevel_english');
  assert.equal(telegramHref('t.me/edulevel_english'), 'https://t.me/edulevel_english');
  assert.equal(telegramHref('https://example.com/edulevel'), null);
  assert.equal(telegramHref('javascript:alert(1)'), null);
});
