import { describe, expect, it } from 'vitest';
import { buildJournal } from './buildJournal';
import type { JournalItem } from '../domain/journal';

const base: JournalItem = {
  id: 'a', category: 'culture', title: '한옥의 오늘', summary: '공식 발표의 짧은 요약',
  source: '서울한옥포털', sourceUrl: 'https://hanok.seoul.go.kr/example',
  publishedAt: '2026-09-18', verifiedAt: '2026-10-05', locality: '서울',
  relatedHref: '/hanok/year',
};

describe('buildJournal', () => {
  it('excludes invalid or future-dated items and sorts by publication date', () => {
    const report = buildJournal([
      base,
      { ...base, id: 'older', publishedAt: '2026-08-01', category: 'people' },
      { ...base, id: 'future', publishedAt: '2026-11-01' },
      { ...base, id: 'no-source', sourceUrl: 'javascript:alert(1)' },
    ], '2026-10-05');
    expect(report.items.map((item) => item.id)).toEqual(['a', 'older']);
    expect(report.groups.culture.map((item) => item.id)).toEqual(['a']);
    expect(report.groups.people.map((item) => item.id)).toEqual(['older']);
  });

  it('does not present an editorial snapshot as a live feed', () => {
    const report = buildJournal([base], '2026-10-05');
    expect(report.asOf).toBe('2026-10-05');
    expect(report.items[0].verifiedAt).toBe('2026-10-05');
  });

  it('rejects impossible calendar dates and verification before publication', () => {
    const report = buildJournal([
      base,
      { ...base, id: 'impossible', publishedAt: '2026-02-30' },
      { ...base, id: 'unverified', verifiedAt: '2026-09-17' },
    ], '2026-10-05');
    expect(report.items.map((item) => item.id)).toEqual(['a']);
  });
});
