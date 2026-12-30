import { describe, expect, it } from 'vitest';
import { blank, conflicts, dateAt, put, reorder, summary, visits, type Plan } from './plan';

const first = { ...blank({ name: '경기전', category: '문화유산' }, 0, [], 'a'), note: '정문', travel: 15 };
const second = blank(first, 0, [first], 'b');
const plan: Plan = {
  id: 'trip', title: '전주', start: '2028-02-28', days: 3, colors: [], stops: [first, second],
};

describe('planner', () => {
  it('handles calendar boundaries without a local timezone offset', () => {
    expect(dateAt(plan.start, 1)).toBe('2028-02-29');
    expect(dateAt(plan.start, 2)).toBe('2028-03-01');
  });
  it('keeps repeat visits distinct and retries idempotent', () => {
    const edited = { ...second, cost: 12000 };
    const next = put(put(plan, edited), edited);
    expect(next.stops).toEqual([first, edited]);
    expect(summary(next.stops)).toMatchObject({ cost: 12000, travel: 15, stay: 120 });
  });
  it('flags both visits when travel overlaps a scheduled start', () => {
    expect(conflicts(plan.stops).size).toBe(0);
    expect(conflicts([first, { ...second, start: second.start - 1 }])).toEqual(new Set(['a', 'b']));
  });
  it('moves notes with visits and preserves the original for cancellation', () => {
    const next = reorder(plan, first, 1, 0)!;
    expect(visits(next, 0)).toEqual([second]);
    expect(visits(next, 1)[0]).toMatchObject({ id: 'a', note: '정문' });
    expect(plan.stops[0].day).toBe(0);
  });
});
