import { describe, expect, it } from 'vitest';
import { withLocalizedMetadata } from './seo';

describe('withLocalizedMetadata', () => {
  it('keeps the requested locale and route in canonical, language, and Open Graph URLs', () => {
    const metadata = withLocalizedMetadata(
      { title: 'Discovery', openGraph: { title: 'Discovery', type: 'website' } },
      '/discover',
      'ja',
    );

    expect(metadata.alternates?.canonical).toBe('https://onmaru.site/ja/discover');
    expect(metadata.alternates?.languages).toMatchObject({
      ko: 'https://onmaru.site/ko/discover',
      en: 'https://onmaru.site/en/discover',
      ja: 'https://onmaru.site/ja/discover',
      zh: 'https://onmaru.site/zh/discover',
      'x-default': 'https://onmaru.site/ko/discover',
    });
    expect(metadata.openGraph).toMatchObject({ url: 'https://onmaru.site/ja/discover' });
  });
});
