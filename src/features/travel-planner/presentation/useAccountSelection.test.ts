// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { useAccountSelection } from './useAccountSelection';

afterEach(() => {
  cleanup();
  window.history.replaceState(null, '', '/');
});

it('retains an account trip across reload initialization without discarding routing state', () => {
  window.history.replaceState({ marker: 'router-state' }, '', '/ko/planner?view=map#day');
  const trip = { planId: 'trip-a', roomId: 'room-a', title: 'QA', startDate: '', endDate: '' };
  const selected = renderHook(() => useAccountSelection());
  act(() => selected.result.current[1](trip));
  expect(window.location.pathname + window.location.search + window.location.hash)
    .toBe('/ko/planner?view=map&planId=trip-a#day');
  expect(window.history.state).toEqual({ marker: 'router-state' });
  selected.unmount();
  // The page passes the URL parameter back after a reload.
  const restored = renderHook(() => useAccountSelection(new URLSearchParams(window.location.search).get('planId')!));
  expect(restored.result.current[0]).toBe('trip-a');
});

it('replaces creation parameters and clears selection on exit, even without an initial deep link', () => {
  window.history.replaceState(null, '', '/en/planner?newTrip=1&start=2027-01-22&days=3');
  const selected = renderHook(() => useAccountSelection());
  act(() => selected.result.current[1]('created-plan'));
  expect(window.location.pathname + window.location.search).toBe('/en/planner?planId=created-plan');
  act(() => selected.result.current[1]('another-plan'));
  expect(new URLSearchParams(window.location.search).getAll('planId')).toEqual(['another-plan']);
  act(() => selected.result.current[1](undefined));
  expect(window.location.search).toBe('');
  expect(selected.result.current[0]).toBeUndefined();
});
