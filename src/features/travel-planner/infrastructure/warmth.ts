import { MAP_LOAD_TIMEOUT_MS } from '@/features/map/public/places';
import type { KakaoMap } from '@/features/map/types';
import { defaultVisitReviewRepository as repository, type VisitReview } from '@/features/visit-review';
import type { Position } from '../application/map';
import { reviewRegion, warmthSpots, type WarmthSpot } from '../application/warmth';

function regionAt({ lat, lng }: Position) {
  return new Promise<string | null>((resolve, reject) => {
    const services = window.kakao.maps.services;
    const timer = window.setTimeout(() => reject(Error('Timeout')), MAP_LOAD_TIMEOUT_MS);
    new services.Geocoder().coord2RegionCode(
      lng,
      lat,
      (results: { region_type: string; code: string }[], status: string) => {
        window.clearTimeout(timer);
        if (status === services.Status.ERROR) return reject(Error('Geocoder'));
        const match = status === services.Status.OK && results.find((item) => item.region_type === 'B');
        resolve(match ? reviewRegion(match.code) : null);
      },
    );
  });
}

// ponytail: reads up to 5 pages (250 newest) per city. Use a bounding-box query once the API has one.
async function cityReviews(regionCode: string) {
  const reviews: VisitReview[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 5; page++) {
    const next = await repository.listReviews({ scope: 'REGION', regionCode, limit: 50, cursor });
    reviews.push(...next.items);
    if (!next.hasMore || !next.nextCursor) break;
    cursor = next.nextCursor;
  }
  return reviews;
}

export async function loadWarmth(visits: Position[]) {
  const regions = new Set(await Promise.all(visits.map(regionAt)));
  regions.delete(null);
  const reviews = await Promise.all([...regions].map((code) => cityReviews(code!)));
  return warmthSpots(reviews.flat(), visits);
}

export function drawWarmth(
  map: KakaoMap,
  spots: WarmthSpot[],
  className: string,
  select: (spot: WarmthSpot) => void,
) {
  const maps = window.kakao.maps;
  const overlays = spots.map((spot) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = className;
    chip.dataset.mood = spot.mood;
    chip.textContent = spot.mood;
    chip.title = spot.name;
    chip.setAttribute('aria-label', `${spot.name} ${spot.mood}, 후기 ${spot.reviews.length}개`);
    chip.onclick = () => select(spot);
    // Sits above the point so it does not cover a visit pin at the same place.
    return new maps.CustomOverlay({
      map,
      position: new maps.LatLng(spot.lat, spot.lng),
      content: chip,
      clickable: true,
      yAnchor: 1.9,
      zIndex: 1,
    });
  });
  return () => overlays.forEach((overlay) => overlay.setMap(null));
}
