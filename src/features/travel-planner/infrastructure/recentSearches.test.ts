// @vitest-environment jsdom
import { beforeEach, expect, it } from 'vitest';
import { recentSearches } from '../domain/recentSearches';
import { createRecentSearchStore } from './recentSearches';

beforeEach(() => sessionStorage.clear());
it('normalizes, deduplicates and caps recent queries without accepting malformed values', () => {
  expect(recentSearches([' 서울  숲 ', '서울 숲', 3, '', 'x'.repeat(81), 'Cafe', 'cafe']))
    .toEqual(['서울 숲', 'Cafe']);
  expect(recentSearches({ queries: ['서울'] })).toEqual([]);
  expect(recentSearches(Array.from({ length: 12 }, (_, n) => `장소${n}`))).toHaveLength(10);
});
it('survives adapter remount, isolates accounts and supports removal and clearing', () => {
  const store = createRecentSearchStore(() => sessionStorage);
  store.write('A', ['경복궁', '서울숲']);
  const restored = createRecentSearchStore(() => sessionStorage);
  expect(restored.read('A')).toEqual(['경복궁', '서울숲']);
  expect(restored.read('B')).toEqual([]);
  restored.write('A', restored.read('A').filter((query) => query !== '경복궁'));
  expect(store.read('A')).toEqual(['서울숲']);
  restored.clear();
  expect(store.read('A')).toEqual([]);
});
it('treats corrupt or unavailable browser storage as optional', () => {
  const key = 'onmaru.planner.recentSearches.v1';
  sessionStorage.setItem(key, '{');
  expect(createRecentSearchStore(() => sessionStorage).read('A')).toEqual([]);
  const blocked = createRecentSearchStore(() => { throw new Error('Blocked'); });
  expect(blocked.read('A')).toEqual([]);
  expect(() => blocked.write('A', ['서울'])).not.toThrow();
  expect(() => blocked.clear()).not.toThrow();
});
