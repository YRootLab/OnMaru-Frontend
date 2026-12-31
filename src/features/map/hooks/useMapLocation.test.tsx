// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { toast } from 'sonner';
import { useMapStore } from './useMapStore';
import { useMapLocation } from './useMapLocation';

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('next-intl', () => ({ useTranslations: () => (key: string) => key }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));
const moveTo = vi.hoisted(() => vi.fn());
vi.mock('./useLocationOverlay', () => ({ useLocationOverlay: () => moveTo }));

const map = {};
const getCurrentPosition = vi.fn();
const query = vi.fn();

beforeEach(() => {
  getCurrentPosition.mockReset();
  query.mockReset();
  moveTo.mockReset();
  vi.mocked(toast.error).mockReset();
  localStorage.clear();
  vi.stubGlobal('navigator', { geolocation: { getCurrentPosition }, permissions: { query } });
  useMapStore.setState({ ...useMapStore.getInitialState(), map }, true);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('does not ask on entry, even with a stale grant record', async () => {
  localStorage.setItem('om_location_permission_granted', 'granted');
  query.mockResolvedValue({ state: 'prompt' });
  const { result } = renderHook(() => useMapLocation(map));
  await act(async () => {});
  expect(query).toHaveBeenCalled();
  expect(result.current.showLocationModal).toBe(false);
  expect(getCurrentPosition).not.toHaveBeenCalled();
});

it.each(['desktop', 'mobile'])('asks after the %s location button, then locates on allow', async (button) => {
  query.mockResolvedValue({ state: 'prompt' });
  const { result } = renderHook(() => useMapLocation(map));
  await act(async () => {
    if (button === 'desktop') result.current.locate();
    else useMapStore.getState().requestMyLocation();
  });
  await waitFor(() => expect(result.current.showLocationModal).toBe(true));
  expect(getCurrentPosition).not.toHaveBeenCalled();
  act(() => result.current.handleLocationAllow());
  expect(result.current.showLocationModal).toBe(false);
  expect(getCurrentPosition).toHaveBeenCalledTimes(2);
});

it('still starts at the current location for visitors who already allowed it', async () => {
  query.mockResolvedValue({ state: 'granted' });
  const { result } = renderHook(() => useMapLocation(map));
  await waitFor(() => expect(getCurrentPosition).toHaveBeenCalledTimes(2));
  expect(result.current.showLocationModal).toBe(false);
});

it('uses whichever lookup answers first and only reports failure when both fail', async () => {
  query.mockResolvedValue({ state: 'granted' });
  const { result } = renderHook(() => useMapLocation(map));
  await waitFor(() => expect(getCurrentPosition).toHaveBeenCalledTimes(2));
  const [precise, coarse] = getCurrentPosition.mock.calls;
  await act(async () => precise[1]({ code: 3 }));
  await act(async () => coarse[0]({ coords: { latitude: 37.5, longitude: 127, accuracy: 88 } }));
  expect(moveTo).toHaveBeenCalledWith({ lat: 37.5, lng: 127 }, expect.any(Number), 88);
  expect(toast.error).not.toHaveBeenCalled();

  getCurrentPosition.mockClear();
  await act(async () => result.current.locate());
  expect(result.current.isLocating).toBe(true);
  await act(async () => getCurrentPosition.mock.calls.forEach(([, fail]) => fail({ code: 3 })));
  expect(result.current.isLocating).toBe(false);
  expect(toast.error).toHaveBeenCalledWith('locationFailed');
});
