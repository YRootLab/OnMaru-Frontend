import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { buildMonthlyEdition } from '@/features/seasons/application/monthlyEdition';
import { monthlyStories } from '@/features/seasons/infrastructure/monthlyStories';
import MonthlyIssue from '@/features/seasons/presentation/MonthlyIssue';

export const metadata: Metadata = { title: '2026년 10월호 — 온마루 저널', description: '한옥의 대문에서 전통시장의 저녁까지. 출처를 확인한 온마루 월간 저널 창간호.' };

export default async function JournalIssueRoute({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== '2026-10') notFound();
  return <MonthlyIssue edition={buildMonthlyEdition(monthlyStories, '2026-10-06')} />;
}
