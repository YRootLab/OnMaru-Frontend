import type { VisitReview } from '@/features/visit-review';
import type { Position } from './map';

export type WarmthSpot = Position & {
  placeId: string;
  name: string;
  mood: '북적' | '한적';
  reviews: VisitReview[];
};

/** The visible map. `gap` is the size of one speech bubble in degrees. */
export type WarmthView = { sw: Position; ne: Position; gap: Position };

/** The review API names a city by its legal district code, except Jongno. */
export function reviewRegion(districtCode: string) {
  if (!/^\d{10}$/.test(districtCode)) return null;
  const city = districtCode.slice(0, 5);
  return city === '11110' ? 'kr-11-jongno' : 'kr-datalab-' + city;
}

function majority(rated: VisitReview[]) {
  const busy = rated.filter((review) => review.mood === '북적').length * 2 - rated.length;
  // On a tie the newest review decides.
  return busy ? (busy > 0 ? '북적' : '한적') : rated[0].mood!;
}

/** One spot per place in view, newest first. A spot whose bubble would cover an earlier one waits for a closer zoom. */
export function warmthSpots(reviews: VisitReview[], { sw, ne, gap }: WarmthView): WarmthSpot[] {
  const places = new Map<string, VisitReview[]>();
  for (const review of [...reviews].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const { lat, lng, mood, placeId } = review;
    if (!mood || lat < sw.lat || lat > ne.lat || lng < sw.lng || lng > ne.lng) continue;
    const group = places.get(placeId);
    if (group) group.push(review);
    else places.set(placeId, [review]);
  }
  const spots: WarmthSpot[] = [];
  for (const group of places.values()) {
    const [{ placeId, placeName, lat, lng }] = group;
    const covered = spots.some(
      (spot) => Math.abs(spot.lat - lat) < gap.lat && Math.abs(spot.lng - lng) < gap.lng,
    );
    if (!covered) spots.push({ placeId, name: placeName, lat, lng, mood: majority(group), reviews: group });
  }
  return spots;
}
