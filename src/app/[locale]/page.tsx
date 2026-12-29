import type { Metadata } from 'next';
import JourneyHome from '@/features/journey-curator/components/JourneyHome';
import JsonLd from '@/shared/components/JsonLd';
import { OG_IMAGE, withLocalizedMetadata } from '@/shared/utils/seo';

const pageMetadata: Metadata = {
  title: '온마루 — 한옥의 온기를 잇다',
  description:
    '온마루는 한옥과 한국 문화유산을 탐색하고, 장소 이야기와 오디오 도슨트, 여행 여정을 연결하는 문화관광 플랫폼입니다.',
  openGraph: {
    title: '온마루 — 한옥의 온기를 잇다',
    description: '한옥과 한국 문화유산을 탐색하고 장소 이야기, 오디오 도슨트, 여행 여정을 연결하는 온마루 문화관광 플랫폼입니다.',
    images: [OG_IMAGE],
    type: 'website',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return withLocalizedMetadata(pageMetadata, '', locale);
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
      inLanguage: 'ko',
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: '온마루', item: 'https://onmaru.site/{locale}' },
      ],
    },
  ],
};

const faqItems = [
  {
    question: '온마루는 어떤 서비스인가요?',
    answer: '온마루는 한옥과 한국 문화유산을 탐색하고, 장소 이야기와 오디오 도슨트, 여행 여정을 연결하는 문화관광 플랫폼입니다.',
  },
  {
    question: '온마루에서 무엇을 탐색할 수 있나요?',
    answer: '한옥도감에서 전통 한옥과 문화유산 정보를 살펴보고, 탐색마루에서 전통 공간과 K-Culture 장소를 찾을 수 있습니다.',
  },
  {
    question: '온마루 지도에서는 무엇을 할 수 있나요?',
    answer: '온마루 지도에서 전국의 한옥마을과 고택을 지도 기반으로 확인하고 주변 장소를 탐색할 수 있습니다.',
  },
  {
    question: '소리마루는 어떤 서비스인가요?',
    answer: '소리마루는 한국 문화유산과 한옥의 이야기를 오디오 도슨트 형태로 들을 수 있는 온마루의 오디오 서비스입니다.',
  },
];

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const localizedJsonLd = JSON.parse(JSON.stringify(websiteJsonLd).replaceAll('{locale}', locale));
  return (
    <>
      <JourneyHome />
      <section aria-labelledby="onmaru-faq-title" className="onmaru-seo-summary">
        <h2 id="onmaru-faq-title">온마루 자주 묻는 질문</h2>
        <p>온마루는 한옥과 한국 문화유산, 장소 이야기, 오디오 도슨트, 여행 여정을 연결하는 문화관광 플랫폼입니다.</p>
        {faqItems.map(({ question, answer }) => (
          <article key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </article>
        ))}
      </section>
      <JsonLd data={localizedJsonLd} />
    </>
  );
}
