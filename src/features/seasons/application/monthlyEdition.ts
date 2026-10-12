import type { MonthlyEdition, MonthlyStory, RetrospectiveMonth } from '../domain/monthlyEdition';

const seasonFor = (month: number): RetrospectiveMonth['season'] => {
  if ([12, 1, 2].includes(month)) return 'winter';
  if ([3, 4, 5].includes(month)) return 'spring';
  if ([6, 7, 8].includes(month)) return 'summer';
  return 'autumn';
};

export function getRetrospectiveMonths(): RetrospectiveMonth[] {
  return Array.from({ length: 12 }, (_, index) => {
    const year = index < 3 ? 2025 : 2026;
    const month = index < 3 ? index + 10 : index - 2;
    return {
      key: `${year}-${String(month).padStart(2, '0')}`,
      year, month, season: seasonFor(month), kind: 'retrospective',
      hanokHref: `/hanok/year#month-${month}`,
    };
  });
}

export function buildMonthlyEdition(stories: MonthlyStory[], asOf: string): MonthlyEdition {
  const seen = new Set<string>();
  const eligible = stories.filter((story) => {
    let url: URL;
    try { url = new URL(story.sourceUrl); } catch { return false; }
    if (url.protocol !== 'https:' || seen.has(story.sourceUrl)) return false;
    if (!story.id || !story.title || !story.summary || !story.sourceName || !story.connection) return false;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(story.publishedAt) || !/^\d{4}-\d{2}-\d{2}$/.test(story.verifiedAt)) return false;
    if (story.verifiedAt > asOf || story.publishedAt > story.verifiedAt) return false;
    seen.add(story.sourceUrl);
    return true;
  });
  return { slug: '2026-10', asOf, stories: eligible.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)) };
}
