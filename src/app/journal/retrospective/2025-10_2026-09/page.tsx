import type { Metadata } from 'next';
import { getRetrospectiveMonths } from '@/features/seasons/application/monthlyEdition';
import { editorialFeed } from '@/features/seasons/infrastructure/editorialFeed';
import RetrospectivePage from '@/features/seasons/presentation/RetrospectivePage';

export const metadata: Metadata = { title: '지난 열두 달 — 온마루 저널', description: '2025년 10월부터 2026년 9월까지, 한옥과 동네를 계절로 다시 읽는 온마루 회고 특집.' };

export default function RetrospectiveRoute() {
  return <RetrospectivePage months={getRetrospectiveMonths()} records={editorialFeed} />;
}
