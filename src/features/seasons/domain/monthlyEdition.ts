export type EditorialTopic = 'hanok' | 'market' | 'craft' | 'people' | 'food';

export interface MonthlyStory {
  id: string;
  topic: EditorialTopic;
  title: string;
  summary: string;
  sourceName: string;
  sourceUrl: string;
  publishedAt: string;
  verifiedAt: string;
  locality: string;
  connection: string;
  eventEndAt?: string;
  imagePath?: string;
  imageCredit?: string;
}

export interface RetrospectiveMonth {
  key: string;
  year: number;
  month: number;
  season: 'winter' | 'spring' | 'summer' | 'autumn';
  kind: 'retrospective';
  hanokHref: string;
}

export interface MonthlyEdition {
  slug: '2026-10';
  asOf: string;
  stories: MonthlyStory[];
}
