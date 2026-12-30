import { apiRequest } from '@/lib/api/client';
import type { StampPlace, StampPlaceSearch } from '../application/findStampPlaces';

export const searchStampPlaces: StampPlaceSearch = async (bbox, signal) => {
  const result = await apiRequest<{ items: StampPlace[] }>('/map/info/places', {
    method: 'GET', params: { category: 'HANOK', limit: '20', bbox },
    auth: false, credentials: 'omit', cache: 'no-store', signal,
  });
  return result.items.filter(place => typeof place?.placeId === 'string' && place.placeId
    && typeof place.name === 'string' && place.name);
};
