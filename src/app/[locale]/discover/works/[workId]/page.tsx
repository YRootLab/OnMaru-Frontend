import type { Metadata } from 'next';
import WorkDetailView from '@/features/k-culture-discovery/presentation/components/WorkDetailView';
import { buildAlternates, OG_IMAGE } from '@/shared/utils/seo';
import { fetchDiscoveryWorkDetail } from '@/features/k-culture-discovery/infrastructure/discoverySource';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ workId: string }>;
}): Promise<Metadata> {
  const { workId } = await params;
  const work = await fetchDiscoveryWorkDetail(decodeURIComponent(workId));
  if (!work) return { title: '작품 상세 — 탐색마루 | 온마루' };

  const artists = work.artists.map((a) => a.name).join(', ');
  const description = work.summaryPoints[0] ?? `${work.canonicalTitle}${artists ? ` — ${artists}` : ''}`;
  const pathname = `/discover/works/${workId}`;
  return {
    title: `${work.canonicalTitle} — 탐색마루 | 온마루`,
    description,
    alternates: buildAlternates(pathname),
    openGraph: {
      title: `${work.canonicalTitle} | 온마루`,
      description,
      images: [work.workArtwork ? { url: work.workArtwork } : OG_IMAGE],
      type: 'website',
    },
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ workId: string }>;
}) {
  const { workId } = await params;
  return <WorkDetailView workId={decodeURIComponent(workId)} backHref="/discover/works" />;
}
