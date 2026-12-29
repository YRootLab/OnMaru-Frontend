import type { Metadata } from 'next';
import { StampBook } from '@/features/stamp';
import { getStampServerRepository } from '@/features/stamp/infrastructure/stampServerRepository';
import { withLocalizedMetadata } from '@/shared/utils/seo';

const pageMetadata: Metadata = {
  title: '수결첩 — 나의 전국 한옥 탐방 인장첩 | 온마루',
  description: '전국 8도의 아름다운 한옥과 고택을 방문하고 모으는 나만의 전통 수결(스탬프) 도감입니다.',
  openGraph: {
    title: '한옥 수결첩 — 온마루',
    description: '전국 한옥 방문 인장을 모으는 디지털 수결첩',
    type: 'website',
  },
};

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return withLocalizedMetadata(pageMetadata, '/stamps', locale);
}

export default async function StampsPage() {
  const initialCatalog = await Promise.resolve()
    .then(() => getStampServerRepository().getCatalog())
    .catch(() => null);
  return <StampBook initialCatalog={initialCatalog} />;
}
