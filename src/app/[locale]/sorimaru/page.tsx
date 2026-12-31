import Loading from './loading';
import { Suspense } from 'react';
import { SorimaruAudioFeature } from '@/features/sorimaru-audio/components/SorimaruAudioFeature';
import { Metadata } from 'next';
import { OG_IMAGE, withLocalizedMetadata } from '@/shared/utils/seo';

const pageMetadata: Metadata = {
  title: '소리마루 — 한국의 소리와 문화유산 오디오 도슨트 | 온마루',
  description: '한국 문화유산과 한옥의 이야기를 장소와 연결된 오디오 도슨트로 들을 수 있는 온마루의 오디오 서비스입니다.',
  openGraph: {
    title: '소리마루 — 한국의 소리와 문화유산 오디오 도슨트 | 온마루',
    description: '한국 문화유산과 한옥의 이야기를 오디오 도슨트로 듣는 온마루의 소리마루입니다.',
    images: [OG_IMAGE],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '소리마루 — 온마루',
    description: '한국 문화유산과 한옥의 이야기를 오디오 도슨트로 듣습니다.',
    images: [OG_IMAGE.url],
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return withLocalizedMetadata(pageMetadata, '/sorimaru', locale);
}

export default function SoriMaruPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SorimaruAudioFeature backgroundVariant="hanji-journey" />
    </Suspense>
  );
}

