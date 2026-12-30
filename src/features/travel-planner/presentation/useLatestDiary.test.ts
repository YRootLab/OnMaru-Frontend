import { expect, it, vi } from 'vitest';
import { latestDiary } from './useLatestDiary';

const trip = {
  exportId: 'trip', version: 1, sourceRevision: 1, title: '여행', startDate: '2026-10-01',
  endDate: '2026-10-02', coverUrl: null, diary: { jobId: 'journal', state: 'SUCCEEDED' as const },
};
const page = { items: [trip], nextCursor: null, diaryRemaining: 1 };
const job = {
  exportId: 'trip', version: 1, remaining: 1, ...trip.diary,
  result: [{ title: '안동', body: '달빛 아래', imageUrl: '/art' }],
};
const signal = new AbortController().signal;

it('완료된 일기가 있는 다음 페이지까지 찾는다', async () => {
  const listExports = vi.fn().mockResolvedValueOnce({ ...page, items: [], nextCursor: 'next' }).mockResolvedValue(page);
  const getDiary = vi.fn().mockResolvedValue(job);
  expect((await latestDiary(signal, { listExports, getDiary }))?.pages).toEqual(job.result);
  expect(listExports).toHaveBeenLastCalledWith('next', signal);
  expect(getDiary).toHaveBeenCalledTimes(1);
});

it('다른 여행 일기를 표시하지 않는다', async () => {
  await expect(latestDiary(signal, {
    listExports: async () => page, getDiary: async () => ({ ...job, exportId: 'other' }),
  })).rejects.toThrow('Diary mismatch');
});

it('조회 실패를 빈 일기로 바꾸지 않는다', async () => {
  await expect(latestDiary(signal, {
    listExports: vi.fn().mockRejectedValue(new Error('offline')), getDiary: vi.fn(),
  })).rejects.toThrow('offline');
});
