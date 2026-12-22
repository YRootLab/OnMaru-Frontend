import type { MetadataRoute } from 'next';

const BASE_URL = 'https://onmaru.site';
const LOCALES = ['ko', 'en', 'ja', 'zh'] as const;

const PAGES = [
  { path: '', priority: 1.0, changeFrequency: 'daily' },
  { path: '/hanok', priority: 0.9, changeFrequency: 'daily' },
  { path: '/journey', priority: 0.9, changeFrequency: 'weekly' },
  { path: '/map', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/seasons', priority: 0.8, changeFrequency: 'monthly' },
  { path: '/discover', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/sorimaru', priority: 0.8, changeFrequency: 'weekly' },
  { path: '/stamps', priority: 0.7, changeFrequency: 'monthly' },
  { path: '/discover/works', priority: 0.7, changeFrequency: 'weekly' },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap(({ path, priority, changeFrequency }) =>
    LOCALES.map((locale) => ({
      url: `${BASE_URL}/${locale}${path}`,
      priority,
      changeFrequency,
      lastModified: new Date(),
    }))
  );
}
