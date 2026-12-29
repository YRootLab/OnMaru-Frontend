import type { Metadata } from 'next';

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

  return {
    ...metadata,
    alternates: buildAlternates(pathname, locale),
    openGraph: {
      ...openGraph,
      url: buildLocalizedUrl(pathname, locale),
    },
  };
}

export const OG_IMAGE = {
  url: `${BASE_URL}/images/logo/onmaru-logo-dark-charcoal.png`,
};
