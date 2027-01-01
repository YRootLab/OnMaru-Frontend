import type { Metadata } from 'next';
import englishMessages from '../../../messages/en.json';

const BASE_URL = 'https://onmaru.site';
const LOCALES = ['ko', 'en', 'ja', 'zh'] as const;
type Locale = (typeof LOCALES)[number];

function normalizeLocale(locale: string): Locale {
  return LOCALES.includes(locale as Locale) ? (locale as Locale) : LOCALES[0];
}

export function buildLocalizedUrl(pathname: string, locale: string): string {
  return `${BASE_URL}/${normalizeLocale(locale)}${pathname}`;
}

export function buildAlternates(pathname: string, locale: string = LOCALES[0]) {
  const normalizedLocale = normalizeLocale(locale);
  return {
    canonical: buildLocalizedUrl(pathname, normalizedLocale),
    languages: Object.fromEntries([
      ...LOCALES.map((l) => [l, `${BASE_URL}/${l}${pathname}`]),
      ['x-default', `${BASE_URL}/ko${pathname}`],
    ]),
  };
}

export function withLocalizedMetadata(
  metadata: Metadata,
  pathname: string,
  locale: string,
): Metadata {
  const openGraph = metadata.openGraph && typeof metadata.openGraph === 'object'
    ? metadata.openGraph
    : {};

  const pageKey = pathname.startsWith('/discover/works/') ? 'discoverWorkDetail'
    : pathname === '/discover/works' ? 'discoverWorks'
    : pathname.startsWith('/discover/places/') ? 'discoverPlaceDetail'
    : pathname.split('/').filter(Boolean)[0] || 'home';
  const englishPage = (englishMessages.pages as Record<string,{title:string;description?:string}>)[pageKey];
  const english = locale === 'en';
  const title = english ? englishPage?.title ?? englishMessages.meta.siteTitle : metadata.title;
  const description = english ? englishPage?.description ?? englishMessages.meta.siteDescription : metadata.description;
  return {
    ...metadata,
    title,
    description,
    alternates: buildAlternates(pathname, locale),
    openGraph: {
      ...openGraph,
      ...(english ? {title: englishPage?.title ?? englishMessages.meta.siteTitle, description: englishPage?.description ?? englishMessages.meta.siteDescription} : {}),
      url: buildLocalizedUrl(pathname, locale),
    },
  };
}

export const OG_IMAGE = {
  url: `${BASE_URL}/images/share/oni-night-v1.jpg`,
  width: 1200,
  height: 630,
  type: 'image/jpeg',
};
