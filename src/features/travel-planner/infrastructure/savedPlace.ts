import { apiRequest } from '@/shared/api';
import { savedVisit, type SavedPlace } from '../application/savedPlace';

type Detail = { address?: string | null; coordinates?: { lat: number; lng: number } | null };

/** The saved list has no coordinates, so they come from the place detail. */
export async function loadSavedVisit(place: SavedPlace, signal: AbortSignal) {
  const detail = await apiRequest<Detail>('/places/' + encodeURIComponent(place.id), {
    signal,
    cache: 'no-store',
  });
  return savedVisit({ ...place, address: detail.address ?? place.address }, detail.coordinates);
}
