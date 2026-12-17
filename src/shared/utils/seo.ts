const BASE_URL = 'https://onmaru.site';
const LOCALES = ['ko', 'en', 'ja', 'zh'] as const;

export function buildAlternates(pathname: string) {
  return {
    canonical: `${BASE_URL}/ko${pathname}`,
    languages: Object.fromEntries([
      ...LOCALES.map((l) => [l, `${BASE_URL}/${l}${pathname}`]),
      ['x-default', `${BASE_URL}/ko${pathname}`],
    ]),
  };
}

export const OG_IMAGE = {
  url: `${BASE_URL}/og-image.png`,
  width: 1200,
  height: 630,
};
