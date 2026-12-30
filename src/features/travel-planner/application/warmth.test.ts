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
it('groups nearby places, nearest first, and uses the majority mood', () => {
  const spots = warmthSpots(
    [
      review('b', 37.01, '한적'),
      review('b', 37.01, '북적'),
      review('a', 37.001, '한적'),
      review('a', 37.001, '북적'),
      review('a', 37.001, '북적'),
      review('next door', 37.0015, '북적'),
      review('unrated', 37),
      review('far', 37.1, '한적'),
    ],
    [{ lat: 37, lng: 127 }],
  );
  expect(spots.map((spot) => [spot.name, spot.mood, spot.reviews.length])).toEqual([
    ['a 외 1곳', '북적', 4],
    ['b', '한적', 2],
  ]);
});
it('shows nothing without a located visit', () => {
  expect(warmthSpots([review('a', 37, '한적')], [])).toEqual([]);
});
