import type { Metadata } from 'next';
import GuideEditor from '@/features/trip-pocket/presentation/GuideEditor';
import { withLocalizedMetadata } from '@/shared/utils/seo';

const pageMetadata: Metadata = {
  title: '여행 가이드 | 온마루',
  description: '온마루 여행 가이드',
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return withLocalizedMetadata(pageMetadata, '/guide', locale);
}

export default function GuidePage() {
  return <GuideEditor />;
}
