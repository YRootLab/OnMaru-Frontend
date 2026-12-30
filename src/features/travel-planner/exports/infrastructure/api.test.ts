import { afterEach, expect, it, vi } from 'vitest';
const { request } = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock('@/lib/api/client', () => ({
  apiRequest: request,
  USE_MOCK: false,
  getApiV1BaseUrl: () => '/api/proxy/api/v1',
}));
import { exportApi } from './api';
const signal = new AbortController().signal;
const key = '00000000-0000-4000-8000-000000000001';
const ref = { exportId: key, version: 1, sourceRevision: 2 };
function mock(data: unknown) {
  request.mockResolvedValueOnce({ schemaVersion: '1.2', data });
}
afterEach(() => {
  vi.resetAllMocks();
  vi.unstubAllGlobals();
});
it('checks reviewed revisions, reads saved versions and never overwrites an export', async () => {
  const snapshot = {
    meta: { planId: key, planRevision: 2, title: '여행', startDate: '2027-01-16', endDate: '2027-01-16' },
    days: [{ dayId: key, date: '2027-01-16', stops: [], legs: [] }],
    summary: [{ dayId: key }],
    totals: { unknownLegCount: 0, costKrw: 0 },
  };
  mock(snapshot);
  expect(await exportApi.reviewPlan(key, 2, signal)).toEqual(snapshot);
  mock(snapshot);
  await expect(exportApi.reviewPlan(key, 3, signal)).rejects.toThrow();
  mock(ref);
  expect(await exportApi.saveExport(key, key, 2, key)).toEqual(ref);
  expect(request).toHaveBeenLastCalledWith(
    '/map-rooms/' + key + '/trip-plan-exports',
    expect.objectContaining({
      method: 'POST',
      csrf: true,
      retry: false,
      body: {
        planId: key,
        expectedRevision: 2,
        opId: key,
        replaceExportId: null,
        expectedExportVersion: null,
      },
    }),
  );
  mock({ items: [], nextCursor: null, diaryRemaining: null });
  expect((await exportApi.listExports(undefined, signal)).items).toEqual([]);
  mock({ ...ref, snapshot });
  expect(await exportApi.getExport(ref, signal)).toEqual(snapshot);
  mock({ ...ref, version: 2, snapshot });
  await expect(exportApi.getExport(ref, signal)).rejects.toThrow();
});
it('binds diary jobs to the requested export, job and version', async () => {
  const result = { jobId: key, exportId: key, version: 1, state: 'QUEUED', remaining: 2, result: null };
  mock(result);
  expect(await exportApi.requestDiary(ref, key)).toEqual(result);
  expect(request).toHaveBeenLastCalledWith(
    '/me/trip-plan-exports/' + key + '/diaries',
    expect.objectContaining({ method: 'POST', csrf: true, body: { opId: key, version: 1 } }),
  );
  mock(result);
  expect(await exportApi.getDiary(key, signal)).toEqual(result);
  mock({ ...result, state: 'SUCCEEDED' });
  await expect(exportApi.getDiary(key, signal)).rejects.toThrow();
});
it('uses the configured proxy for generated pictures and never sends credentials to external hosts', async () => {
  vi.stubGlobal('window', { location: { origin: 'http://localhost:3000' } });
  const fetcher = vi.fn(async () => new Response('image', { headers: { 'Content-Type': 'image/png' } }));
  vi.stubGlobal('fetch', fetcher);
  const art = {
    title: '장면',
    body: '본문',
    imageUrl: '/api/v1/me/diary-jobs/' + key + '/art/1',
    imageSource: 'GENERATED' as const,
  };
  await exportApi.getDiaryArt(key, 1, art, signal);
  expect(fetcher).toHaveBeenCalledWith(
    new URL('http://localhost:3000/api/proxy' + art.imageUrl),
    expect.objectContaining({ credentials: 'include' }),
  );
  const other = { ...art, imageUrl: 'https://image.invalid/a.png' };
  await expect(exportApi.getDiaryArt(key, 1, other, signal)).rejects.toThrow();
  await exportApi.getDiaryArt(key, 1, { ...other, imageSource: 'DEFAULT' }, signal);
  expect(fetcher).toHaveBeenLastCalledWith(expect.any(URL), expect.objectContaining({ credentials: 'omit' }));
});
