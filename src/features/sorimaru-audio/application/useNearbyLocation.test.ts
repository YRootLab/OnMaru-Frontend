// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { SorimaruRepository } from './SorimaruRepository';
import { useNearbyLocation } from './useNearbyLocation';

const original = Object.getOwnPropertyDescriptor(navigator, 'geolocation');
afterEach(() => {
  vi.useRealTimers();
  if (original) Object.defineProperty(navigator, 'geolocation', original);
  else Reflect.deleteProperty(navigator, 'geolocation');
});

function setup() {
  vi.useFakeTimers();
  const getCurrentPosition = vi.fn();
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition } });
  const listNearbyStories = vi.fn();
  const api = { listNearbyStories } as unknown as SorimaruRepository;
  const hook = renderHook(() => useNearbyLocation(api, undefined));
  return { ...hook, getCurrentPosition, listNearbyStories };
}

const position = { coords: { latitude: 37, longitude: 127 } };

it('releases an unanswered permission prompt and ignores late callbacks after retry', () => {
  const { result, getCurrentPosition, listNearbyStories } = setup();
  act(() => { result.current.locate(); result.current.locate(); });
  expect(getCurrentPosition).toHaveBeenCalledTimes(1);
  act(() => { vi.advanceTimersByTime(10000); });
  expect(result.current).toMatchObject({ busy: false, phase: 'locationTimeout' });
  act(() => { result.current.locate(); getCurrentPosition.mock.calls[0][0](position); });
  expect(listNearbyStories).not.toHaveBeenCalled();
  act(() => getCurrentPosition.mock.calls[1][1]({ code: 1 }));
  expect(result.current).toMatchObject({ busy: false, phase: 'locationDenied' });
});

it('bounds a stalled nearby query and ignores a late response', async () => {
  const { result, getCurrentPosition, listNearbyStories } = setup();
  let finish!: (page: object) => void;
  listNearbyStories.mockReturnValue(new Promise(resolve => { finish = resolve; }));
  act(() => result.current.locate());
  act(() => { void getCurrentPosition.mock.calls[0][0](position); });
  expect(result.current.phase).toBe('nearbyLoading');
  act(() => { vi.advanceTimersByTime(10000); });
  await act(async () => { finish({ items: [{}] }); });
  expect(result.current).toMatchObject({ busy: false, phase: 'nearbyFailed', stories: [] });
});
