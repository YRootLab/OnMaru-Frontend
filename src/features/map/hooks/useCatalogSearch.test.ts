import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { apiRequest } from '@/lib/api/client';
import { closeSearch, search, useCatalog } from './useCatalogSearch';

vi.mock('@/lib/api/client', () => ({ apiRequest: vi.fn() }));

afterEach(() => {
  vi.unstubAllEnvs();
  closeSearch();
  vi.resetAllMocks();
});

it('전국 검색어 두 글자 미만은 조회하지 않는다', async () => {
  await search('전 !');
  expect(apiRequest).not.toHaveBeenCalled();
  expect(useCatalog.getState().error).toContain('두 글자');
});

it('늦게 도착한 이전 응답은 새 지도에 표시하지 않는다', async () => {
  let finish!: (response: unknown) => void;
  vi.mocked(apiRequest)
    .mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }))
    .mockResolvedValueOnce({ items: [{ name: '북촌' }], hasMore: false });
  const first = search('전주');
  await search('북촌');
  finish({ items: [{ name: '전주' }], hasMore: true });
  await first;
  expect(useCatalog.getState().items[0].name).toBe('북촌');
  expect(useCatalog.getState().hasMore).toBe(false);
});

it('반경과 카테고리를 유지해서 다음 페이지를 가져온다', async () => {
  vi.mocked(apiRequest).mockResolvedValue({ items: [], hasMore: false });
  const nearby = { lat: 35.8, lng: 127.15, radiusM: 500 };
  await search({ query: '', nearby, category: 'CAFE', page: 2 });
  expect(apiRequest).toHaveBeenCalledWith('/map/info/search', expect.objectContaining({
    params: { query: '', ...nearby, category: 'CAFE', page: 2 },
  }));
});

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_MAP_SEARCH_MODE', '');
});

it('통합 검색 404 이후에는 운영 중인 검색으로 이어간다', async () => {
  const response = { items: [{ placeId: 'p1', name: '성심당', category: 'HANOK_CAFE',
    coordinates: { lat: 36.3, lng: 127.4 } }] };
  vi.mocked(apiRequest).mockRejectedValueOnce({ status: 404 }).mockResolvedValue(response);
  await search('성심당');
  expect(useCatalog.getState().items[0]).toMatchObject({ name: '성심당', category: 'CAFE' });
  await search('대전');
  expect(vi.mocked(apiRequest).mock.calls.map(([path]) => path)).toEqual([
    '/map/info/search', '/home/curated-courses', '/home/curated-courses',
  ]);
});
