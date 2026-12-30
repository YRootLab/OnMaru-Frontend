import type { VisitReview } from '@/features/visit-review';
import type { Position } from './map';

export type WarmthSpot = Position & {
  placeId: string;
  name: string;
  mood: '북적' | '한적';
  reviews: VisitReview[];
};

const RADIUS_KM = 2;
const MERGE_KM = 0.1;
const MAX_SPOTS = 30;

function distance(a: Position, b: Position) {
  const y = (a.lat - b.lat) * 111.2;
  const x = (a.lng - b.lng) * 111.2 * Math.cos((a.lat * Math.PI) / 180);
  return Math.hypot(x, y);
}

/** The review API names a city by its legal district code, except Jongno. */
export function reviewRegion(districtCode: string) {
  if (!/^\d{10}$/.test(districtCode)) return null;
  const city = districtCode.slice(0, 5);
  return city === '11110' ? 'kr-11-jongno' : 'kr-datalab-' + city;
}

function majority(rated: VisitReview[]) {
  const busy = rated.filter((review) => review.mood === '북적').length * 2 - rated.length;
  // On a tie the first review of the nearest place decides.
  return busy ? (busy > 0 ? '북적' : '한적') : rated[0].mood!;
}

/** Groups rated reviews into spots close to the visits, nearest first. */
export function warmthSpots(reviews: VisitReview[], visits: Position[]): WarmthSpot[] {
  const near = (review: VisitReview) => Math.min(...visits.map((visit) => distance(visit, review)));
  const nearby = reviews
    .filter((review) => review.mood)
    .map((review) => ({ review, km: near(review) }))
    .filter(({ km }) => km <= RADIUS_KM)
    .sort((a, b) => a.km - b.km);
  // Places this close would cover each other on the map, so they share one spot.
  const groups: VisitReview[][] = [];
  for (const { review } of nearby) {
    const group = groups.find(
      ([first]) => first.placeId === review.placeId || distance(first, review) <= MERGE_KM,
    );
    if (group) group.push(review);
    else groups.push([review]);
  }
  return groups.slice(0, MAX_SPOTS).map((group) => {
    const [{ placeId, placeName, lat, lng }] = group;
    const others = new Set(group.map((review) => review.placeId)).size - 1;
    return {
      placeId,
      name: others ? `${placeName} 외 ${others}곳` : placeName,
      lat,
      lng,
      mood: majority(group),
      reviews: group,
    };
  });
}
