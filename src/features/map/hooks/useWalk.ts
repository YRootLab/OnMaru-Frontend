import { useEffect, useState } from 'react';
import { apiRequest } from '@/lib/api/client';
import { sorimaruRepository } from '@/features/sorimaru-audio/infrastructure/sorimaruHttpRepository';
import type { Stop } from '../domain/walk';

export function useWalk(lat: number, lng: number) {
  const [results, set] = useState<{ places: Stop[]; pending: number; errors: number }>({
    places: [],
    pending: 3,
    errors: 0,
  });
  useEffect(() => {
    const abort = new AbortController();
    set({ places: [], pending: 3, errors: 0 });
    const add = (items: Stop[], error = 0) => {
      if (!abort.signal.aborted)
        set((old) => ({
          places: old.places.concat(items),
          pending: old.pending - 1,
          errors: old.errors + error,
        }));
    };
    for (const category of ['CAFE', 'FOOD'] as const) {
      apiRequest<{ items: (Stop & { placeId: string })[] }>('/map/info/search', {
        params: { lat, lng, radiusM: 500, category, page: 1, query: '' },
        signal: abort.signal,
        retry: false,
        timeoutMs: 5500,
      })
        .then((r) =>
          add(
            r.items.map((p) => ({
              id: p.placeId,
              lat: p.lat,
              lng: p.lng,
              name: p.name,
              kind: category,
            })),
          ),
        )
        .catch(() => add([], 1));
    }
    let finished = false;
    const timer = setTimeout(() => {
      finished = true;
      add([], 1);
    }, 5500);
    sorimaruRepository
      .listNearbyStories(lat, lng, 500)
      .then(({ items }) => {
        if (!finished)
          add(
            items.flatMap((story) =>
              story.coordinates
                ? [
                    {
                      ...story.coordinates,
                      id: story.linkedPlaceId || 'audio-' + story.storyId,
                      name: story.title,
                      story,
                      kind: 'SIGHT' as const,
                    },
                  ]
                : [],
            ),
          );
      })
      .catch(() => {
        if (!finished) add([], 1);
      })
      .finally(() => clearTimeout(timer));
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [lat, lng]);
  return results;
}
