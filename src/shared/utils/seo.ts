const BASE_URL = 'https://onmaru.site';
const LOCALES = ['ko', 'en', 'ja', 'zh'] as const;

export function buildAlternates(pathname: string, locale: (typeof LOCALES)[number] = 'ko') {
  return {
    canonical: `${BASE_URL}/${locale}${pathname}`,
    languages: Object.fromEntries([
      ...LOCALES.map((l) => [l, `${BASE_URL}/${l}${pathname}`]),
      ['x-default', `${BASE_URL}/ko${pathname}`],
    ]),
  };
}

export const OG_IMAGE = {
  url: `${BASE_URL}/images/logo/onmaru-logo-dark-charcoal.png`,
};
