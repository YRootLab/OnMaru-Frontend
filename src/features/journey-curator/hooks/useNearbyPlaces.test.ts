import { expect, it, vi } from 'vitest';
import { apiRequest } from '@/shared/api';
import { loadNearby } from './useNearbyPlaces';

vi.mock('@/shared/api', () => ({ apiRequest: vi.fn() }));

it('추천 장소를 제외하고 카페가 없을 때만 1km로 확장한다', async () => {
  const point = { latitude: 37.58, longitude: 126.98, accuracy: 'EXACT' } as const;
  const cafe = { placeId: 'cafe', name: '다방', category: 'CAFE', distanceM: 700, provider: 'SEMAS' };
  vi.mocked(apiRequest)
    .mockResolvedValueOnce({ items: [{ ...cafe, placeId: 'anchor', distanceM: 0 }, cafe] })
    .mockResolvedValueOnce({ items: [cafe, cafe, { ...cafe, placeId: 'food', category: 'FOOD' }] });
  expect(await loadNearby(point, 'anchor', 'CAFE', new AbortController().signal))
    .toEqual({ items: [cafe], radiusM: 1000 });
  expect(apiRequest).toHaveBeenNthCalledWith(2, '/map/info/search', expect.objectContaining({
    params: { lat: 37.58, lng: 126.98, category: 'CAFE', radiusM: 1000, page: 1 },
  }));
});
