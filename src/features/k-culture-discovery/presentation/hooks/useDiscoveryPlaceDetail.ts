import { useQuery } from '@apollo/client/react';
import { GET_DISCOVERY_PLACE } from '@/lib/graphql/queries';
import type { DiscoveryPlaceDetail } from '../../domain/types';

export interface UseDiscoveryPlaceDetailResult {
  place: DiscoveryPlaceDetail | null;
  isLoading: boolean;
  isNotFound: boolean;
  isError: boolean;
}

export function useDiscoveryPlaceDetail(placeId: string): UseDiscoveryPlaceDetailResult {
  const { data, loading, error } = useQuery<{ discoveryPlace: { placeId: string; name: string; address: string; description: string; images: string[]; lat: number | null; lng: number | null; saveAvailable: boolean; savedByMe: boolean | null } | null }>(GET_DISCOVERY_PLACE, {
    variables: { id: placeId },
    skip: !placeId,
  });

  const raw = data?.discoveryPlace;
  const place: DiscoveryPlaceDetail | null = raw
    ? {
        placeId: raw.placeId,
        name: raw.name,
        address: raw.address,
        description: raw.description,
        images: raw.images,
        coordinates: { latitude: raw.lat ?? 0, longitude: raw.lng ?? 0 },
        region: { code: '', nameKo: '' },
        placeRoles: [],
        topics: [],
        sourceTaxonomy: { provider: '', lclsSystm2: null, lclsSystm3: null, labelKo: '' },
        odii: { linked: false, storyCount: 0 },
        placeSummaryPoints: [],
        kContents: { relationCount: 0, href: '' },
        saveAvailable: raw.saveAvailable,
        savedByMe: raw.savedByMe,
      }
    : null;

  return {
    place,
    isLoading: loading,
    isNotFound: !loading && !error && !raw,
    isError: !!error,
  };
}
