import { useQuery } from '@apollo/client/react';
import { GET_WORK } from '@/lib/graphql/queries';
import type { Artist, WorkDetail, WorkType } from '../domain/types';

interface WorkDetailQueryData {
  work: {
    workId: string;
    title: string;
    englishTitle: string | null;
    type: string;
    releaseYear: number | null;
    artwork: string | null;
    artists: Artist[];
    publicPlaceCount: number;
    workTags: string[];
    summaryPoints: string[];
    officialPageUrl: string | null;
  } | null;
}

export function useApolloWork(workId: string) {
  const { data, loading, error } = useQuery<WorkDetailQueryData>(GET_WORK, {
    variables: { id: workId },
    skip: !workId,
  });

  const raw = data?.work;
  const work: WorkDetail | null = raw
    ? {
        workId: raw.workId,
        canonicalTitle: raw.title,
        englishTitle: raw.englishTitle,
        type: raw.type as WorkType,
        releaseYear: raw.releaseYear ?? null,
        artists: raw.artists,
        workArtwork: raw.artwork ?? null,
        publicPlaceCount: raw.publicPlaceCount,
        workTags: raw.workTags,
        summaryPoints: raw.summaryPoints ?? [],
        officialPageUrl: raw.officialPageUrl ?? null,
        metadataSources: [],
        placesHref: '',
      }
    : null;

  return { data: work, loading, error };
}
