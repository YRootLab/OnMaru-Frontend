import type { DiscoveryPlaceDetail } from '../../domain/types';
import { usePlaceQuery } from '../../detailQueries';

export interface UseDiscoveryPlaceDetailResult {
  place: DiscoveryPlaceDetail | null;
  isLoading: boolean;
  isNotFound: boolean;
  isError: boolean;
}

export function useDiscoveryPlaceDetail(placeId: string): UseDiscoveryPlaceDetailResult {
  const { data: place, loading, error } = usePlaceQuery(placeId);
  return {
    place,
    isLoading: loading,
    isNotFound: !loading && !error && !place,
    isError: !!error,
  };
}
