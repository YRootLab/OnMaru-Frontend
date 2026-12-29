import type { Metadata } from 'next';
import { OG_IMAGE, withLocalizedMetadata } from '@/shared/utils/seo';

const pageMetadata: Metadata = {
  other: { 'page-type': 'map', 'site-kind': 'place' },
  title: '한옥 지도 — 온마루',
  description: '전국 한옥마을과 고택을 지도에서 봅니다.',
  openGraph: {
    title: '한옥 지도 — 온마루',
    description: '전국 한옥마을과 고택을 지도에서 봅니다.',
    images: [OG_IMAGE],
    type: 'website',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return withLocalizedMetadata(pageMetadata, '/map', locale);
}

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
