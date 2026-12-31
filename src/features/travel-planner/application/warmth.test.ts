import { expect, it } from 'vitest';
import type { VisitReview } from '@/features/visit-review';
import { reviewRegion, warmthSpots } from './warmth';

const review = (placeId: string, lat: number, mood?: VisitReview['mood']): VisitReview => ({
  id: placeId + Math.random(),
  placeId,
  placeName: placeId,
  lat,
  lng: 127,
  text: '',
  mood,
  likeCount: 0,
  likedByMe: false,
  mine: false,
  createdAt: '2026-12-31T00:00:00Z',
});

it('maps district codes to review regions and ignores the sea', () => {
  expect(reviewRegion('1111014600')).toBe('kr-11-jongno');
  expect(reviewRegion('5211111000')).toBe('kr-datalab-52111');
  expect(reviewRegion('90009')).toBeNull();
});
const view = { sw: { lat: 36, lng: 126 }, ne: { lat: 38, lng: 128 }, gap: { lat: 0.1, lng: 0.1 }, controls: [] };
it('shows places in view without any visit and uses the majority mood', () => {
  const spots = warmthSpots(
    [review('a', 37, '한적'), review('a', 37, '북적'), review('a', 37, '북적'), review('unrated', 37.5), review('outside', 39, '한적')],
    view,
  );
  expect(spots.map((spot) => [spot.name, spot.mood, spot.reviews.length])).toEqual([['a', '북적', 3]]);
});
it('keeps the newest place when two bubbles would overlap, until the map is closer', () => {
  const near = [
    { ...review('old', 37, '한적'), createdAt: '2026-12-01T00:00:00Z' },
    review('new', 37.05, '북적'),
  ];
  expect(warmthSpots(near, view).map((spot) => spot.name)).toEqual(['new']);
  expect(warmthSpots(near, { ...view, gap: { lat: 0.01, lng: 0.01 } })).toHaveLength(2);
});
it('leaves out a bubble that would lie under a button or be cut off at the top', () => {
  const controls = [{ sw: { lat: 37.05, lng: 126.9 }, ne: { lat: 37.2, lng: 127.1 } }];
  expect(warmthSpots([review('under', 37, '한적'), review('below', 36.9, '한적')], { ...view, controls }).map((spot) => spot.name)).toEqual(['below']);
  expect(warmthSpots([review('top', 37.95, '한적')], view)).toEqual([]);
});
