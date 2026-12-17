import { useQuery } from '@apollo/client/react';
import { GET_WORK } from '@/lib/graphql/queries';
import type { WorkDetail } from '../../domain/types';

export interface UseDiscoveryWorkDetailResult {
  work: WorkDetail | null;
  isLoading: boolean;
  isNotFound: boolean;
  isError: boolean;
}

export function useDiscoveryWorkDetail(workId: string): UseDiscoveryWorkDetailResult {
  const { data, loading, error } = useQuery<{ work: { workId: string; title: string; type: string; releaseYear: number | null; artwork: string | null; summaryPoints: string[]; officialPageUrl: string | null } | null }>(GET_WORK, {
    variables: { id: workId },
    skip: !workId,
  });

  const raw = data?.work;
  const work: WorkDetail | null = raw
    ? {
        workId: raw.workId,
        canonicalTitle: raw.title,
        englishTitle: null,
        type: raw.type as import('../../domain/types').WorkType,
        releaseYear: raw.releaseYear ?? null,
        artists: [],
        workArtwork: raw.artwork ?? null,
        publicPlaceCount: 0,
        workTags: [],
        summaryPoints: raw.summaryPoints ?? [],
        officialPageUrl: raw.officialPageUrl ?? null,
        metadataSources: [],
        placesHref: '',
      }
    : null;

  return {
    work,
    isLoading: loading,
    isNotFound: !loading && !error && !raw,
    isError: !!error,
  };
}
