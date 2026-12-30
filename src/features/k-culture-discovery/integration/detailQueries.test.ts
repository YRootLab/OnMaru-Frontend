// @vitest-environment jsdom
import { cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useDiscoveryPlaceDetail } from '../presentation/hooks/useDiscoveryPlaceDetail';
import { useDiscoveryWorkDetail } from '../presentation/hooks/useDiscoveryWorkDetail';

const query = vi.hoisted(() => vi.fn());
vi.mock('@apollo/client/react', () => ({ useQuery: query }));

afterEach(() => {
  cleanup();
  query.mockReset();
});

it('skips an empty place ID and separates missing data from a failed request', () => {
  query.mockReturnValue({ loading: false });
  const hook = renderHook((id: string) => useDiscoveryPlaceDetail(id), { initialProps: '' });
  expect(query).toHaveBeenCalledWith(expect.anything(), { variables: { id: '' }, skip: true });
  expect(hook.result.current.isNotFound).toBe(true);
  query.mockReturnValue({ loading: false, error: Error('offline') });
  hook.rerender('place');
  expect(hook.result.current).toMatchObject({ isNotFound: false, isError: true });
  query.mockReturnValue({ loading: false, data: { discoveryPlace: { placeId: 'place', lat: 37, lng: null } } });
  hook.rerender('place');
  expect(hook.result.current.place?.coordinates).toEqual({ latitude: 37, longitude: 0 });
});

it('preserves work title and defaults when Apollo returns partial optional fields', () => {
  query.mockReturnValue({ loading: true });
  const hook = renderHook(() => useDiscoveryWorkDetail('work'));
  expect(hook.result.current).toMatchObject({ isLoading: true, isNotFound: false });
  query.mockReturnValue({ loading: false, data: { work: { workId: 'work', title: '작품' } } });
  hook.rerender();
  expect(query).toHaveBeenCalledWith(expect.anything(), { variables: { id: 'work' }, skip: false });
  expect(hook.result.current.work).toMatchObject({
    canonicalTitle: '작품', workArtwork: null, summaryPoints: [], metadataSources: [],
  });
});
