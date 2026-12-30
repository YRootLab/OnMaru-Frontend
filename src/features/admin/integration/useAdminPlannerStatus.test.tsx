// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { PlannerStatusResult } from '../application/adminPlannerStatus';
import examples from '../infrastructure/adminPlannerStatus.fixture.json';
import { decodePlannerStatus } from '../infrastructure/adminPlannerStatusRepository';
import { useAdminPlannerStatus } from '../presentation/useAdminPlannerStatus';

let hidden: boolean;
const success = { kind: 'success', data: decodePlannerStatus(examples.OK) } as const;
const reauthenticate = vi.fn(async () => {});

beforeEach(() => {
  hidden = false;
  reauthenticate.mockClear();
  vi.spyOn(document, 'hidden', 'get').mockImplementation(() => hidden);
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

it('waits ten seconds after completion and discards a response from before the tab was hidden', async () => {
  vi.useFakeTimers();
  let finish!: (result: PlannerStatusResult) => void;
  const read = vi.fn<(signal: AbortSignal) => Promise<PlannerStatusResult>>()
    .mockImplementationOnce(() => new Promise((resolve) => { finish = resolve; }))
    .mockResolvedValue({ kind: 'failed' });
  const { result, unmount } = renderHook(() => useAdminPlannerStatus(read, reauthenticate));
  act(() => result.current.retry());
  expect(read).toHaveBeenCalledTimes(1);
  hidden = true;
  act(() => document.dispatchEvent(new Event('visibilitychange')));
  expect(read.mock.calls[0][0].aborted).toBe(true);
  await act(async () => {
    finish(success);
    await vi.advanceTimersByTimeAsync(20_000);
  });
  expect(read).toHaveBeenCalledTimes(1);
  expect(result.current.data).toBeNull();
  hidden = false;
  await act(async () => document.dispatchEvent(new Event('visibilitychange')));
  expect(read).toHaveBeenCalledTimes(2);
  await act(async () => vi.advanceTimersByTimeAsync(9_999));
  expect(read).toHaveBeenCalledTimes(2);
  await act(async () => vi.advanceTimersByTimeAsync(1));
  expect(read).toHaveBeenCalledTimes(3);
  unmount();
  await vi.advanceTimersByTimeAsync(10_000);
  expect(read).toHaveBeenCalledTimes(3);
});

it.each(['unauthorized', 'forbidden'] as const)('clears previous data and stops on %s', async (kind) => {
  const read = vi.fn<() => Promise<PlannerStatusResult>>()
    .mockResolvedValueOnce(success)
    .mockResolvedValueOnce({ kind: 'failed' })
    .mockResolvedValueOnce({ kind });
  const { result, unmount } = renderHook(() => useAdminPlannerStatus(read, reauthenticate));
  await waitFor(() => expect(result.current.data).toEqual(success.data));
  await act(async () => { result.current.retry(); });
  expect(result.current.data).toEqual(success.data);
  expect(result.current.lastSuccess).toBeInstanceOf(Date);
  await act(async () => { result.current.retry(); });
  expect(result.current.issue).toBe(kind);
  expect(result.current.data).toBeNull();
  expect(reauthenticate).toHaveBeenCalledTimes(kind === 'unauthorized' ? 1 : 0);
  act(() => result.current.retry());
  expect(read).toHaveBeenCalledTimes(3);
  unmount();
});
