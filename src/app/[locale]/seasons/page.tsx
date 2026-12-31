import type { Metadata } from 'next';
import { getHanokYearSnapshot } from '@/features/hanok-year';
import { buildSeasonsGuide } from '@/features/seasons/application/buildSeasonsGuide';
import { seasonForMonth } from '@/features/seasons';
import { SeasonsLanding } from '@/features/seasons/public/views';

import { OG_IMAGE, withLocalizedMetadata } from '@/shared/utils/seo';

const pageMetadata: Metadata = {
  title: '한옥의 사계 — 온마루',
  description: '봄·여름·가을·겨울, 한옥이 계절을 만나는 장면과 실제 한옥 장소를 따라 걷습니다.',
  openGraph: {
    title: '한옥의 사계 | Onmaru',
    description: '봄에서 겨울까지 네 계절의 한옥을 걷는 온마루의 여행.',
    images: [OG_IMAGE],
    type: 'website',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return withLocalizedMetadata(pageMetadata, '/seasons', locale);
}


export default async function JournalRoute({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const snapshot = getHanokYearSnapshot();
  const month = Number(new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Seoul', month: 'numeric' }).format(new Date()));

  // Render immediately with snapshot data (0ms latency, zero Next.js loading screen flash)
  // This guarantees seamless View Transition / Shared Element Transition from /hanok
  const scenes = buildSeasonsGuide({
    villages: snapshot.villages,
    snapshotAt: snapshot.meta.generatedAt,
    locale,
  });

  return <SeasonsLanding scenes={scenes} currentId={seasonForMonth(month)} />;
}

