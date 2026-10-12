import { describe, expect, it } from 'vitest';
import { buildMonthlyEdition, getRetrospectiveMonths } from './monthlyEdition';
import { monthlyStories } from '../infrastructure/monthlyStories';

describe('monthly editorial model', () => {
  it('keeps October 2026 as the first issued edition and labels the prior twelve months as retrospective', () => {
    const months = getRetrospectiveMonths();
    expect(months).toHaveLength(12);
    expect(months[0]).toMatchObject({ key: '2025-10', season: 'autumn', month: 10 });
    expect(months[1]).toMatchObject({ key: '2025-11', season: 'autumn', month: 11 });
    expect(months[11]).toMatchObject({ key: '2026-09', season: 'autumn', month: 9 });
    expect(months.every((item) => item.kind === 'retrospective')).toBe(true);
  });

  it('includes only verified source-linked stories and does not pull retrospective news into the October edition', () => {
    const edition = buildMonthlyEdition(monthlyStories, '2026-10-06');
    expect(edition.slug).toBe('2026-10');
    expect(edition.stories.every((item) => item.sourceUrl.startsWith('https://'))).toBe(true);
    expect(edition.stories.every((item) => item.verifiedAt <= edition.asOf)).toBe(true);
    expect(edition.stories.some((item) => item.id === 'traditional-market-chuseok-2026')).toBe(false);
  });

  it('drops non-HTTPS, duplicate-source, and future-verified candidates', () => {
    const first = monthlyStories[0];
    const edition = buildMonthlyEdition([
      first,
      { ...first, id: 'duplicate' },
      { ...first, id: 'unsafe', sourceUrl: 'http://example.com/article' },
      { ...first, id: 'future', sourceUrl: 'https://example.com/article', verifiedAt: '2026-11-01' },
    ], '2026-10-06');
    expect(edition.stories.map((story) => story.id)).toEqual([first.id]);
  });
});
