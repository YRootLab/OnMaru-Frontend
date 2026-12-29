import type { Metadata } from 'next';
import DiscoveryWorksPage from '@/features/k-culture-discovery/DiscoveryWorksPage';
import { withLocalizedMetadata } from '@/shared/utils/seo';

const pageMetadata: Metadata = {
  title: '작품 목록 — 탐색마루 | 온마루',
  description: 'K-드라마, 영화, 예능, 뮤직비디오 등 K-Culture 작품 목록을 탐색하세요.',
  openGraph: {
    title: '작품 목록 — 온마루',
    description: 'K-Culture 작품을 탐색하다',
    type: 'website',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return withLocalizedMetadata(pageMetadata, '/discover/works', locale);
}

export default function WorksPage() {
  return <DiscoveryWorksPage />;
}
