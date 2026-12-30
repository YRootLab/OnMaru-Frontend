import { expect, it, vi } from 'vitest';
import { around, grouped, type Discovery, type Nearby, type Query } from './visitSearch';

const point = { lat: 35, lng: 127 };
const signal = new AbortController().signal;
const empty = { items: [], hasMore: false, coverage: 'PARTIAL' };
function makeApi(): Discovery {
  return {
    catalog: vi.fn().mockResolvedValue(empty),
    coverage: vi.fn(),
    overview: vi.fn(),
    external: vi.fn(),
  };
}
it('expands a missing category only and keeps the query and the center', async () => {
  const api = makeApi();
  const query: Query = {
    category: 'FOOD',
    page: 1,
    query: '비빔밥',
    scope: { type: 'NEARBY', ...point, radiusM: 500 },
  };
  await around(api, query, signal);
  expect(api.catalog).toHaveBeenCalledTimes(2);
  expect(api.catalog).toHaveBeenLastCalledWith(
    { ...query, scope: { ...query.scope, radiusM: 1000 } },
    signal,
  );
});
it('keeps the wider radius on later pages of an expanded search', async () => {
  const api = makeApi();
  const found = { ...empty, items: [{ name: '2페이지 식당' } as Nearby] };
  vi.mocked(api.catalog).mockImplementation(async ({ scope }) =>
    scope?.type === 'NEARBY' && scope.radiusM === 1000 ? found : empty,
  );
  const query: Query = {
    category: 'FOOD',
    page: 2,
    query: '',
    scope: { type: 'NEARBY', ...point, radiusM: 500 },
  };
  await expect(around(api, query, signal)).resolves.toBe(found);
  expect(api.catalog).toHaveBeenLastCalledWith(
    { ...query, scope: { ...query.scope, radiusM: 1000 } },
    signal,
  );
});
it('does not expand region searches', async () => {
  const api = makeApi();
  await around(
    api,
    { category: 'FOOD', page: 1, query: '', scope: { type: 'REGION', regionCode: 'region' } },
    signal,
  );
  expect(api.catalog).toHaveBeenCalledOnce();
});
it('requests each category independently and waits for explicit expansion of empty categories', async () => {
  const api = makeApi();
  vi.mocked(api.catalog).mockImplementation(async (query) => ({
    ...empty,
    items: query.category === 'CAFE' ? [] : [{ category: query.category } as Nearby],
  }));
  const items = await grouped(api, point, signal);
  expect(items.map((item) => item.category)).toEqual(['FOOD', 'STAY']);
  expect(api.catalog).toHaveBeenCalledTimes(3);
});
it('does not treat access failures as empty searches', async () => {
  const api = makeApi();
  vi.mocked(api.catalog).mockRejectedValue({ status: 401 });
  await expect(
    around(
      api,
      { category: 'STAY', page: 1, query: '', scope: { ...point, type: 'NEARBY', radiusM: 500 } },
      signal,
    ),
  ).rejects.toMatchObject({ status: 401 });
  expect(api.catalog).toHaveBeenCalledOnce();
});
