import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { SiteSection } from '../types';
import { validateSiteSections } from './siteSections';

const current: SiteSection[] = [
  { id: 'sec-hero', key: 'hero', title: 'Hero', subtitle: 'A', isVisible: true, orderIndex: 1 },
  { id: 'sec-news', key: 'news', title: 'News', subtitle: 'B', isVisible: true, orderIndex: 2 },
  { id: 'sec-books', key: 'books', title: 'Books', subtitle: 'C', isVisible: true, orderIndex: 3 }
];

test('Site Builder preserves sections managed outside the editor', () => {
  assert.equal(validateSiteSections([current[0]], current).ok, false);
  const result = validateSiteSections([current[1], current[0], current[2]], current);
  assert.equal(result.ok, true);
  if (result.ok) {
    assert.deepEqual(result.sections.map((section) => section.key), ['news', 'hero', 'books']);
    assert.deepEqual(result.sections.map((section) => section.orderIndex), [1, 2, 3]);
  }
});

test('Site Builder refuses duplicate IDs, key changes, and unsafe CTA links', () => {
  assert.equal(validateSiteSections([current[0], current[0], current[2]], current).ok, false);
  assert.equal(validateSiteSections([current[0], current[1], current[2], { ...current[2], id: 'sec-new' }], current).ok, false);
  assert.equal(validateSiteSections([{ ...current[0], key: 'news' }, current[1], current[2]], current).ok, false);
  assert.equal(validateSiteSections([{ ...current[0], ctaLink: 'javascript:alert(1)' }, current[1], current[2]], current).ok, false);
});
