import type { Metadata } from 'next';
import { buildHanokYear } from '@/features/hanok-year/application/buildHanokYear';
import { buildHanokEncounters } from '@/features/hanok-year/application/buildHanokEncounters';
import { getHanokYearSnapshot } from '@/features/hanok-year/infrastructure/hanokYearSnapshot';
import HanokYearPage from '@/features/hanok-year/presentation/HanokYearPage';

export const metadata: Metadata = {
  title: '우리가 살아온 집, 한옥 — 온마루 저널',
  description: '한옥의 역사와 열두 달의 풍경이 스크롤에 따라 바뀌는 온마루 저널. 눈 내린 겨울과 한옥 소식의 원문도 함께 읽어보세요.',
  openGraph: {
    title: '우리가 살아온 집, 한옥 | 온마루',
    description: 'The Korean home, through time and season. 한옥의 역사와 열두 달의 풍경.',
    type: 'article',
  },
};

export default function HanokYearRoute() {
  const snapshot = getHanokYearSnapshot();
  const report = buildHanokYear(snapshot.villages, snapshot.meta.generatedAt);
  return <HanokYearPage report={report} encounters={buildHanokEncounters(report)} />;
}
