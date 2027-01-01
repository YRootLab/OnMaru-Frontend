import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { JourneyHome, HomeFaqSection } from '@/features/journey-curator/public/home';
import JsonLd from '@/shared/components/JsonLd';
import { OG_IMAGE, withLocalizedMetadata } from '@/shared/utils/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({locale, namespace: 'meta'});
  const metadata = withLocalizedMetadata({
    title: t('siteTitle'),
    description: t('siteDescription'),
  }, '', locale);
  const share = {
    title: t('shareTitle'),
    description: t('shareDescription'),
    images: [{ ...OG_IMAGE, alt: t('shareImageAlt') }],
  };
  return {
    ...metadata,
    openGraph: {
      ...metadata.openGraph,
      ...share,
      type: 'website',
      siteName: locale === 'ko' ? '온마루' : 'OnMaru',
      locale: ({ ko: 'ko_KR', en: 'en_US', ja: 'ja_JP', zh: 'zh_CN' } as Record<string, string>)[locale],
    },
    twitter: { card: 'summary_large_image', ...share },
  };
}

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      '@id': 'https://onmaru.site/#organization',
      name: '온마루',
      alternateName: 'ONMARU',
      url: 'https://onmaru.site',
      logo: 'https://onmaru.site/images/logo/onmaru-logo-dark-charcoal.png',
    },
    {
      '@type': 'WebSite',
      '@id': 'https://onmaru.site/#website',
      name: '온마루',
      alternateName: 'ONMARU',
      url: 'https://onmaru.site',
      description: '한옥과 한국 문화유산을 탐색하고 장소 이야기, 오디오 도슨트, 여행 여정을 연결하는 문화관광 플랫폼',
      publisher: { '@id': 'https://onmaru.site/#organization' },
      inLanguage: ['ko', 'en', 'ja', 'zh'],
    },
    {
      '@type': 'WebPage',
      '@id': 'https://onmaru.site/{locale}#webpage',
      name: '온마루 — 한옥의 온기를 잇다',
      url: 'https://onmaru.site/{locale}',
      isPartOf: { '@id': 'https://onmaru.site/#website' },
      about: { '@id': 'https://onmaru.site/#organization' },
      description: '한옥과 한국 문화유산을 탐색하고 장소 이야기, 오디오 도슨트, 여행 여정을 연결하는 온마루의 대표 페이지입니다.',
      inLanguage: '{locale}',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '온마루', item: 'https://onmaru.site/{locale}' },
      ],
    },
  ],
};

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'homeFaq' });
  const faqItems = [
    { question: t('service.question'), answer: t('service.answer') },
    { question: t('places.question'), answer: t('places.answer') },
    { question: t('map.question'), answer: t('map.answer') },
    { question: t('audio.question'), answer: t('audio.answer') },
  ];
  const localizedJsonLd = JSON.parse(JSON.stringify(websiteJsonLd).replaceAll('{locale}', locale));
  return (
    <>
      <JourneyHome />
      <HomeFaqSection title={t('title')} summary={t('summary')} items={faqItems} />
      <JsonLd data={localizedJsonLd} />
    </>
  );
}
