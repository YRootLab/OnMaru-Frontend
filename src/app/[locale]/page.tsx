import type { Metadata } from 'next';
import JourneyHome from '@/features/journey-curator/components/JourneyHome';
import JsonLd from '@/shared/components/JsonLd';
import { buildAlternates, OG_IMAGE } from '@/shared/utils/seo';

export const metadata: Metadata = {
  title: '온마루 — 한옥의 온기를 잇다',
  description:
    '기분과 정취를 말하면 한옥 문화재, 공간 오디오, 실시간 온기 지도를 하나의 여정으로 엮어 드립니다.',
  alternates: buildAlternates(''),
  openGraph: {
    title: '온마루 — 한옥의 온기를 잇다',
    description: '기분과 정취를 말하면 한옥 문화재, 공간 오디오, 실시간 온기 지도를 하나의 여정으로 엮어 드립니다.',
    images: [OG_IMAGE],
    type: 'website',
  },
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: '온마루',
  url: 'https://onmaru.site',
  description: '전국 한옥의 온기와 이야기를 연결하는 플랫폼',
  inLanguage: ['ko', 'en', 'ja', 'zh'],
};

export default function Home() {
  return (
    <>
      <JsonLd data={websiteJsonLd} />
      <JourneyHome />
    </>
  );
}
