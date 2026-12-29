import { expect, it } from 'vitest';
import type { HomeReview } from '../api/homeApi';
import { photoPostcards } from './photoPostcards';

const reviews = Array.from({ length: 29 }, (_, i) => ({
  placeId: String(i),
  thumbnailUrl: i < 19 ? 'http://example.org/' + i : null,
} as HomeReview));

it('uses photo postcards only when both lanes have enough images', () => {
  const result = photoPostcards(reviews, new Map([['23', 'https://example.org/b'], ['26', 'https://example.org/c']]));
  expect(result).toHaveLength(21);
  expect(result[19]).toMatchObject({ placeId: '23', thumbnailUrl: 'https://example.org/b' });
  expect(result.every(r => r.thumbnailUrl?.startsWith('https:'))).toBe(true);
});
it('deduplicates photos and never assigns a picture to another place', () => {
  const result = photoPostcards(reviews, new Map([['23', 'https://example.org/1'], ['99', 'https://example.org/other']]));
  expect(result).toHaveLength(19);
});
it('prioritizes the available photo if only a few reviews exist', () => {
  expect(photoPostcards(reviews.slice(-3), new Map([['28', 'example.jpg']])).map(r => r.placeId))
    .toEqual(['28','26','27']);
});
