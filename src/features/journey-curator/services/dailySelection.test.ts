import { expect, it } from 'vitest';
import { dailySelection, koreaDay } from './dailySelection';

it('rolls over at midnight in Seoul', () => {
  expect(koreaDay(Date.parse('2026-12-28T15:00:00Z'))).toBe(koreaDay(Date.parse('2026-12-28T14:59:59Z')) + 1);
});
it('keeps up to three unique entries stable throughout the day', () => {
  const items = ['가','나','가','다','라',''];
  const result = dailySelection(items, String, 43);
  expect(result).toEqual(dailySelection(items, String, 43));
  expect(new Set(result).size).toBe(3);
  expect(result).not.toContain('');
  expect(dailySelection([], String, 43)).toEqual([]);
});
