import { expect, it } from 'vitest';
import { savedCategory, savedVisit } from './savedPlace';

it('maps every saved category to one the planner accepts', () => {
  expect(
    ['HANOK_CAFE', 'TRADITIONAL_FOOD', 'HANOK_STAY', 'HANOK', 'HANOK_EXPERIENCE', 'HISTORIC_SITE', undefined].map(savedCategory),
  ).toEqual(['CAFE', 'FOOD', 'STAY', 'HANOK', 'HANOK', 'SIGHT', 'SIGHT']);
});

it('keeps the position and drops a missing or invalid one', () => {
  const place = { id: 'p-1', name: ' 경기전 ', category: 'HISTORIC_SITE', address: '전주' };
  expect(savedVisit(place, { lat: 35.8, lng: 127.1 })).toEqual({
    source: 'MANUAL', name: '경기전', category: 'SIGHT', address: '전주', point: { lat: 35.8, lng: 127.1 },
  });
  expect(savedVisit(place, null)).not.toHaveProperty('point');
  expect(savedVisit(place, { lat: 0, lng: 0 })).not.toHaveProperty('point');
});
