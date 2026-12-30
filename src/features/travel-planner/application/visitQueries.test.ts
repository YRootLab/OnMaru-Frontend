import { expect, it, vi } from 'vitest';
import type { Discovery } from './visitSearch';
import { visitQueries } from './visitQueries';

function searchFixture() {
  const api: Discovery = {
    catalog: vi.fn().mockResolvedValue({ items: [], hasMore: false, coverage: 'PARTIAL' }),
    coverage: vi.fn().mockResolvedValue([]),
    overview: vi.fn(),
    external: vi.fn(),
  };
  return { api, queries: visitQueries(api), signal: new AbortController().signal };
}

it('resolves a named area before requesting a region page with the same signal', async () => {
  const { api, queries, signal } = searchFixture();
  const center = { name: '전주 한옥마을', lat: 35.81, lng: 127.15, regionCode: 'jeonju' };
  vi.mocked(api.catalog).mockResolvedValueOnce({
    items: [{ ...center, placeId: 'village', category: 'HANOK', provider: 'local',
      distanceM: null, address: '전주', dataAsOf: '2026-01' }],
    hasMore: false, coverage: 'PARTIAL',
  });
  const result = await queries.nearby({ name: '전주한옥마을' }, '  차  ', 'CAFE', 2, true)(signal);
  expect(result?.point).toMatchObject(center);
  expect(api.catalog).toHaveBeenNthCalledWith(1, { category: 'ALL', query: '전주한옥마을', page: 1 }, signal);
  expect(api.catalog).toHaveBeenNthCalledWith(2, {
    category: 'CAFE', query: '차', page: 2, scope: { type: 'REGION', regionCode: 'jeonju' },
  }, signal);
});

it('does not query a blank location or fall back to an unrelated region', async () => {
  const { api, queries, signal } = searchFixture();
  await expect(queries.nearby({ name: '' }, '', 'FOOD', 1, false)(signal)).resolves.toBeNull();
  expect(api.catalog).not.toHaveBeenCalled();
  await expect(queries.coverage({ name: '미등록 지역' })(signal)).resolves.toEqual([]);
  expect(api.coverage).not.toHaveBeenCalled();
});
