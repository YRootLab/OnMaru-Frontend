import type { Metadata } from 'next';
import { buildMonthlyEdition } from '@/features/seasons/application/monthlyEdition';
import { monthlyStories } from '@/features/seasons/infrastructure/monthlyStories';
import AnnualReport from '@/features/seasons/presentation/AnnualReport';

export const metadata: Metadata = { title: '2026 기록 장부 — 온마루 저널', description: '온마루 월간 저널의 발행 범위, 출처 집계 기준, 아직 비어 있는 기록을 공개합니다.' };

export default function JournalReportRoute() {
  const edition = buildMonthlyEdition(monthlyStories, '2026-10-06');
  return <AnnualReport issueCount={1} sourceCount={edition.stories.length} asOf={edition.asOf} />;
}
