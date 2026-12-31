import { describe, expect, it } from 'vitest';
import { festivalPeriod, koreaYmd } from './festivalPeriod';

describe('festivalPeriod', () => {
  const today = '20261231';

  it.each([
    ['20261201', '20270112', '진행 중 · 1.12까지'],
    ['20261231', '20261231', '진행 중 · 오늘까지'],
    ['20221101', '20281231', '진행 중 · 2028.12.31까지'],
    ['20270105', '20270112', 'D-5 · 1.5~1.12'],
    ['20270101', '20270101', 'D-1 · 1.1'],
  ])('labels %s-%s', (start, end, label) => {
    expect(festivalPeriod(start, end, today)?.label).toBe(label);
  });

  it.each([
    ['20261201', '20261230'],
    ['20270105', '20270101'],
    ['20260231', '20270101'],
    [undefined, '20270101'],
    ['', ''],
  ])('rejects ended or invalid period %s-%s', (start, end) => {
    expect(festivalPeriod(start, end, today)).toBeNull();
  });

  it('uses the Korean calendar day', () => {
    expect(koreaYmd(Date.UTC(2026, 11, 31, 14, 59))).toBe('20261231');
    expect(koreaYmd(Date.UTC(2026, 11, 31, 15, 0))).toBe('20270101');
  });
});
