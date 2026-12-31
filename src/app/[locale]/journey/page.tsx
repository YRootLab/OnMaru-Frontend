import Loading from './loading';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import JourneyChatPage from '@/features/journey-curator/public/chat';
import { OG_IMAGE, withLocalizedMetadata } from '@/shared/utils/seo';

const pageMetadata: Metadata = {
  title: 'AI 여정 대화 — 온마루',
  description: '조건을 말해 주시면 사진과 장소를 보며 함께 나만의 한옥 여정을 만들어 가요.',
  openGraph: {
    title: 'AI 여정 대화 — 온마루',
    description: '조건을 말해 주시면 사진과 장소를 보며 함께 나만의 한옥 여정을 만들어 가요.',
    images: [OG_IMAGE],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'AI 여정 대화 — 온마루',
    description: '조건을 말하면 한옥과 문화유산 장소를 살펴보며 여행 여정을 만들어 보는 온마루 서비스입니다.',
    images: [OG_IMAGE.url],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return withLocalizedMetadata(pageMetadata, '/journey', locale);
}

export default function JourneyRoute() {
  return (
    <Suspense fallback={<Loading />}>
      <JourneyChatPage />
    </Suspense>
  );
}
