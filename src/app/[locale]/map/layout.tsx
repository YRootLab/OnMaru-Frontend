import type { Metadata } from 'next';
import { buildAlternates, OG_IMAGE } from '@/shared/utils/seo';

export const metadata: Metadata = {
  other: { 'page-type': 'map', 'site-kind': 'place' },
  title: '한옥 지도 — 온마루',
  description: '전국 한옥마을과 고택을 지도에서 봅니다.',
  alternates: buildAlternates('/map'),
  openGraph: {
    title: '한옥 지도 — 온마루',
    description: '전국 한옥마을과 고택을 지도에서 봅니다.',
    images: [OG_IMAGE],
    type: 'website',
  },
};

export default function MapLayout({ children }: { children: React.ReactNode }) {
  return children;
}
