import { MAP_LOAD_TIMEOUT_MS } from '@/features/map/public/places';
import type { KakaoMap } from '@/features/map/types';
import { defaultVisitReviewRepository as repository, type VisitReview } from '@/features/visit-review';
import type { Position } from '../application/map';
import { reviewRegion, type WarmthView } from '../application/warmth';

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
async function feed(onPage: (reviews: VisitReview[]) => void, regionCode?: string) {
  const reviews: VisitReview[] = [];
  let cursor: string | undefined;
  for (let page = 0; page < 5; page++) {
    const next = await repository.listReviews({ scope: regionCode ? 'REGION' : 'ALL', regionCode, limit: 50, cursor });
    reviews.push(...next.items);
    onPage(next.items);
    if (!next.hasMore || !next.nextCursor) break;
    cursor = next.nextCursor;
  }
  return reviews;
}

const BUBBLE = { width: 216, height: 84 };
// From here on the screen covers more cities than a three by three grid of points can name.
const WIDE_LEVEL = 9;

/** `visible` is the part of the map that the schedule panel and menus leave free. */
export function warmthView(map: KakaoMap, visible: Element): WarmthView & { wide: boolean } {
  const bounds = map.getBounds();
  const [a, b] = [bounds.getSouthWest(), bounds.getNorthEast()];
  const node = map.getNode();
  const { clientWidth, clientHeight } = node;
  const origin = node.getBoundingClientRect();
  const free = visible.getBoundingClientRect();
  const covers = [...document.querySelectorAll('[data-over-map]')].map((element) => element.getBoundingClientRect());
  if (free.left > origin.left) covers.push(new DOMRect(origin.left, origin.top, free.left - origin.left, origin.height));
  if (free.bottom < origin.bottom) covers.push(new DOMRect(origin.left, free.bottom, origin.width, origin.bottom - free.bottom));
  const sw = { lat: a.getLat(), lng: a.getLng() };
  const ne = { lat: b.getLat(), lng: b.getLng() };
  const position = (x: number, y: number) => ({
    lat: ne.lat - ((ne.lat - sw.lat) * (y - origin.top)) / clientHeight,
    lng: sw.lng + ((ne.lng - sw.lng) * (x - origin.left)) / clientWidth,
  });
  return {
    sw,
    ne,
    controls: covers.map((box) => ({ sw: position(box.left, box.bottom), ne: position(box.right, box.top) })),
    gap: {
      lat: ((ne.lat - sw.lat) * BUBBLE.height) / clientHeight,
      lng: ((ne.lng - sw.lng) * BUBBLE.width) / clientWidth,
    },
    wide: map.getLevel() >= WIDE_LEVEL,
  };
}

export function onViewChange(map: KakaoMap, visible: Element, listener: () => void) {
  const { event } = window.kakao.maps;
  event.addListener(map, 'idle', listener);
  // Opening or dragging the schedule panel covers other parts of the map without moving it.
  let timer = 0;
  const observer = new ResizeObserver(() => {
    window.clearTimeout(timer);
    timer = window.setTimeout(listener, 150);
  });
  observer.observe(visible);
  return () => {
    event.removeListener(map, 'idle', listener);
    window.clearTimeout(timer);
    observer.disconnect();
  };
}

/**
 * Hands over each page as it arrives, because a full feed takes several seconds.
 * `none` means nobody has left a review anywhere, so moving the map would not help.
 */
export async function loadWarmth(view: ReturnType<typeof warmthView>, onPage: (reviews: VisitReview[]) => void) {
  const reviews = await reviewsIn(view, onPage);
  if (reviews.length) return { reviews, none: false };
  if (view.wide) return { reviews, none: true };
  const none = await repository.listReviews({ scope: 'ALL', limit: 1 }).then(
    (all) => !all.items.length,
    () => false,
  );
  return { reviews, none };
}

async function reviewsIn(
  { sw, ne, wide }: ReturnType<typeof warmthView>,
  onPage: (reviews: VisitReview[]) => void,
) {
  if (wide) return feed(onPage);
  const steps = [0, 0.5, 1];
  const points = steps.flatMap((y) =>
    steps.map((x) => ({ lat: sw.lat + (ne.lat - sw.lat) * y, lng: sw.lng + (ne.lng - sw.lng) * x })),
  );
  const regions = new Set(await Promise.all(points.map(regionAt)));
  regions.delete(null);
  return (await Promise.all([...regions].map((code) => feed(onPage, code!)))).flat();
}

/** Puts a rendered bubble on the map. Kakao measures it here, so it must not be empty. */
export function placeBubble(map: KakaoMap, { lat, lng }: Position, host: HTMLElement) {
  const maps = window.kakao.maps;
  const overlay = new maps.CustomOverlay({
    map,
    position: new maps.LatLng(lat, lng),
    content: host,
    clickable: true,
    yAnchor: 1,
    zIndex: 1,
  });
  return () => overlay.setMap(null);
}
