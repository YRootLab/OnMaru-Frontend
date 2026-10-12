export type JournalCategory = 'culture' | 'region' | 'people' | 'report';

export interface JournalItem {
  id: string;
  category: JournalCategory;
  title: string;
  summary: string;
  source: string;
  sourceUrl: string;
  publishedAt: string;
  verifiedAt: string;
  locality: string;
  relatedHref: string;
}

export interface JournalReport {
  asOf: string;
  items: JournalItem[];
  groups: Record<JournalCategory, JournalItem[]>;
}

export interface JournalSocialLetter {
  id: string;
  platform: 'Instagram' | 'X' | 'Naver Blog';
  title: string;
  description: string;
  source: string;
  href: string;
  note: string;
  previewImage: string;
}
