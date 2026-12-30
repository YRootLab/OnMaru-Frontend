import { MAP_LOAD_TIMEOUT_MS } from '@/features/map/public/places';
import type { KakaoMap } from '@/features/map/types';
import { defaultVisitReviewRepository as repository, type VisitReview } from '@/features/visit-review';
import type { Position } from '../application/map';
import { reviewRegion, type WarmthSpot, type WarmthView } from '../application/warmth';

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

// ponytail: reads up to 5 pages (250 newest) per feed. Use a bounding-box query once the API has one.
async function feed(regionCode?: string) {
  const reviews: VisitReview[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 5; page++) {
    const next = await repository.listReviews({ scope: regionCode ? 'REGION' : 'ALL', regionCode, limit: 50, cursor });
    reviews.push(...next.items);
    if (!next.hasMore || !next.nextCursor) break;
    cursor = next.nextCursor;
  }
  return reviews;
}

const BUBBLE = { width: 216, height: 84 };
// From here on the screen covers more cities than a three by three grid of points can name.
const WIDE_LEVEL = 9;

export function warmthView(map: KakaoMap): WarmthView & { wide: boolean } {
  const bounds = map.getBounds();
  const [a, b] = [bounds.getSouthWest(), bounds.getNorthEast()];
  const { clientWidth, clientHeight } = map.getNode();
  const sw = { lat: a.getLat(), lng: a.getLng() };
  const ne = { lat: b.getLat(), lng: b.getLng() };
  return {
    sw,
    ne,
    gap: {
      lat: ((ne.lat - sw.lat) * BUBBLE.height) / clientHeight,
      lng: ((ne.lng - sw.lng) * BUBBLE.width) / clientWidth,
    },
    wide: map.getLevel() >= WIDE_LEVEL,
  };
}

export function onViewChange(map: KakaoMap, listener: () => void) {
  const { event } = window.kakao.maps;
  event.addListener(map, 'idle', listener);
  return () => event.removeListener(map, 'idle', listener);
}

export async function loadWarmth({ sw, ne, wide }: ReturnType<typeof warmthView>) {
  if (wide) return feed();
  const steps = [0, 0.5, 1];
  const points = steps.flatMap((y) =>
    steps.map((x) => ({ lat: sw.lat + (ne.lat - sw.lat) * y, lng: sw.lng + (ne.lng - sw.lng) * x })),
  );
  const regions = new Set(await Promise.all(points.map(regionAt)));
  regions.delete(null);
  return (await Promise.all([...regions].map((code) => feed(code!)))).flat();
}

/** Puts one element per spot on the map. The caller renders the bubbles into them. */
export function placeWarmth(map: KakaoMap, spots: WarmthSpot[]) {
  const maps = window.kakao.maps;
  const hosts = spots.map(() => document.createElement('div'));
  const overlays = spots.map(
    (spot, index) =>
      new maps.CustomOverlay({
        map,
        position: new maps.LatLng(spot.lat, spot.lng),
        content: hosts[index],
        clickable: true,
        yAnchor: 1,
        zIndex: 1,
      }),
  );
  return { hosts, clear: () => overlays.forEach((overlay) => overlay.setMap(null)) };
}
