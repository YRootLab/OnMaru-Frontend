// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useCommand, useDiaryJob, useExportDetail, useResource } from './useExports';
import type { ExportPort, Job } from '../application/port';

afterEach(cleanup);

it('skips inactive detail reads and invalidates the snapshot on version changes', async () => {
  const api = { getExport: vi.fn().mockResolvedValue({}) };
  const ref = { exportId: 'export', version: 1, sourceRevision: 2 };
  const hook = renderHook((version: number) => useExportDetail(api, version ? { ...ref, version } : undefined),
    { initialProps: 0 });
  expect(api.getExport).not.toHaveBeenCalled();
  await act(async () => hook.rerender(1));
  hook.rerender(1);
  expect(api.getExport).toHaveBeenCalledTimes(1);
  await act(async () => hook.rerender(2));
  expect(api.getExport).toHaveBeenCalledTimes(2);
  expect(api.getExport.mock.calls[0][1].aborted).toBe(true);
  hook.rerender(0);
  expect(hook.result.current.data).toBeUndefined();
});

it('keeps the poll callback stable and aborts the previous resource on key changes', async () => {
  const read = vi.fn(async (signal: AbortSignal) => signal);
  const hook = renderHook(key => useResource(key, read), { initialProps: 'v1' });
  await waitFor(() => expect(hook.result.current.data).toBeDefined());
  const first = hook.result.current;
  hook.rerender('v1');
  expect(hook.result.current.retry).toBe(first.retry);
  expect(read).toHaveBeenCalledTimes(1);
  hook.rerender('v2');
  expect(first.data?.aborted).toBe(true);
  expect(hook.result.current.data).toBeUndefined();
  await waitFor(() => expect(hook.result.current.data?.aborted).toBe(false));
  expect(read).toHaveBeenCalledTimes(2);
});

it('suppresses simultaneous writes and reuses the operation id after response loss', async () => {
  const save = vi.fn().mockRejectedValueOnce(Error('network')).mockResolvedValueOnce('saved');
  const { result } = renderHook(() => useCommand(save));
  await act(async () => {
    await Promise.all([result.current.run(), result.current.run()]);
  });
  expect(save).toHaveBeenCalledTimes(1);
  expect(result.current.error).toBeTruthy();
  await act(async () => {
    await result.current.run();
  });
  expect(save.mock.calls[0][0]).toBe(save.mock.calls[1][0]);
  expect(result.current.data).toBe('saved');
});

it('restores the previous successful diary if regeneration fails', async () => {
  const ref = { exportId: 'export', version: 1, sourceRevision: 2 };
  const first: Job = {
    ...ref,
    jobId: 'existing',
    state: 'SUCCEEDED',
    remaining: 1,
    result: [{ title: '첫째 날', body: '여행', imageUrl: '' }],
  };
  const failed: Job = { ...first, jobId: 'new', state: 'FAILED', result: null };
  const api: ExportPort = {
    reviewPlan: vi.fn(),
    saveExport: vi.fn(),
    listExports: vi.fn(),
    getExport: vi.fn(),
    getDiaryArt: vi.fn(),
    requestDiary: vi.fn().mockResolvedValue(failed),
    getDiary: vi.fn(async (id: string) => (id === 'existing' ? first : failed)),
  };
  const { result } = renderHook(() => useDiaryJob(api, ref, first.jobId));
  await waitFor(() => expect(result.current.job).toEqual(first));
  expect(api.requestDiary).not.toHaveBeenCalled();
  await act(async () => {
    await result.current.request();
  });
  await waitFor(() => expect(result.current.job).toEqual(failed));
  expect(result.current.previous).toEqual(first);
  act(() => result.current.restore());
  await waitFor(() => expect(result.current.job).toEqual(first));
  expect(api.requestDiary).toHaveBeenCalledTimes(1);
});
