// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useMapStore } from './useMapStore';
import { useMapLocation } from './useMapLocation';

vi.mock('next/navigation', () => ({ useSearchParams: () => new URLSearchParams() }));
vi.mock('./useLocationOverlay', () => ({ useLocationOverlay: () => vi.fn() }));

const map = {};
const getCurrentPosition = vi.fn();
const query = vi.fn();

beforeEach(() => {
  getCurrentPosition.mockReset();
  query.mockReset();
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
  expect(getCurrentPosition).toHaveBeenCalledTimes(1);
});

it('still starts at the current location for visitors who already allowed it', async () => {
  query.mockResolvedValue({ state: 'granted' });
  const { result } = renderHook(() => useMapLocation(map));
  await waitFor(() => expect(getCurrentPosition).toHaveBeenCalledTimes(1));
  expect(result.current.showLocationModal).toBe(false);
});
