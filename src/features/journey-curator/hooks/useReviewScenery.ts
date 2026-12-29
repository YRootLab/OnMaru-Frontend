import { useEffect, useState } from 'react';
import { loadCanonicalPlaceDetail } from '@/features/map/services/canonicalPlaceDetail.service';
import { useViewportActivation } from '@/shared/hooks/useViewportActivation';
import type { HomeReview } from '../api/homeApi';
import { photoPostcards } from '../services/photoPostcards';

export function useReviewScenery(reviews: HomeReview[]) {
  const { ref, isActive } = useViewportActivation<HTMLDivElement>({ rootMargin: '900px' });
  const [details, setDetails] = useState(new Map<string, string>());
  const ready = new Set(reviews.map(r => r.thumbnailUrl?.trim()).filter(Boolean));
  // A full set needs no extra place requests. Only enrich sparse responses near the viewport.
  const missing = ready.size >= 20 ? '' : reviews
    .filter(r => !r.thumbnailUrl?.trim() && r.placeId)
    .map(r => encodeURIComponent(r.placeId)).sort().join(',');
  useEffect(() => {
    if (!isActive || !missing) return;
    const controller = new AbortController();
    const queue = missing.split(',').map(decodeURIComponent);
    const result = new Map<string, string>();
    async function worker() {
      while (!controller.signal.aborted && queue.length && result.size + ready.size < 20) {
        const id = queue.shift()!;
        try {
          const detail = await loadCanonicalPlaceDetail(id, controller.signal);
          const photo = detail.images?.find(url => url.trim());
          if (photo) result.set(id, photo);
        } catch {
          // One unavailable place must not hide the other postcards.
        }
      }
    }
    Promise.all([worker(), worker(), worker()]).then(() => {
      if (!controller.signal.aborted) setDetails(result);
    });
    return () => controller.abort();
  }, [isActive, missing, ready.size]);
  return { ref, postcards: photoPostcards(reviews, details) };
}
