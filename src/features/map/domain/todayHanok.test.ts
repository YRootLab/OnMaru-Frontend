import { expect, it } from 'vitest';
import { TODAY_HANOK_IDS, todayHanokId } from './todayHanok';

it('keeps one hanok per Korean day and rotates through all of them', () => {
  const midnight = Date.UTC(2026, 11, 30, 15);
  expect(todayHanokId(midnight)).toBe(todayHanokId(midnight + 86_399_999));
  const ids = TODAY_HANOK_IDS.map((_, day) => todayHanokId(midnight + day * 86_400_000));
  expect(new Set(ids).size).toBe(TODAY_HANOK_IDS.length);
});
