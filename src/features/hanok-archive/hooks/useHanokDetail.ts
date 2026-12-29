import { useQuery } from '@apollo/client/react';
import { GET_HANOK } from '@/lib/graphql/queries';
import type { Village, VillageDetailResponse } from '@/features/hanok-archive/types';

export function useHanokDetail(village: Village) {
  const { data, loading } = useQuery<{ hanok: { description: string; images: string[]; lat: number | null; lng: number | null; address: string } | null }>(GET_HANOK, {
    variables: { id: village.id },
    skip: !village.id,
  });

  const hanok = data?.hanok;
  const detailData: VillageDetailResponse | null = hanok
    ? {
        overview: hanok.description ?? null,
        images: hanok.images ?? [],
        lat: hanok.lat ?? null,
        lng: hanok.lng ?? null,
        addr: hanok.address ?? null,
        source: 'backend' as const,
      }
    : null;

  return { detailData, isLoadingOverview: loading };
}
