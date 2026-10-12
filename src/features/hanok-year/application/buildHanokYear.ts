import type { Village } from '@/features/hanok-archive/types';
import { MONTH_STORIES, type MonthStory } from '../domain/hanokYear';

export interface HanokYearChapter extends MonthStory {
  place: Village;
}

export interface HanokYearReport {
  chapters: HanokYearChapter[];
  total: number;
  regionCount: number;
  regions: { name: string; count: number }[];
  generatedAt: string;
}

export function buildHanokYear(villages: Village[], generatedAt: string): HanokYearReport {
  const byId = new Map(villages.map((place) => [place.id, place]));
  const chapters = MONTH_STORIES.map((story) => {
    const place = byId.get(story.placeId);
    if (!place || !place.image) {
      throw new Error(`Hanok year chapter has no place image: ${story.placeId}`);
    }
    return { ...story, place };
  });
  const counts = villages.reduce<Record<string, number>>((acc, place) => {
    acc[place.region] = (acc[place.region] ?? 0) + 1;
    return acc;
  }, {});

  return {
    chapters,
    total: villages.length,
    regionCount: Object.keys(counts).length,
    regions: Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    generatedAt,
  };
}
