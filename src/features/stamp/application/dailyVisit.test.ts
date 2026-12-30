import { expect, it, vi } from 'vitest';
import { createDailyVisitReporter, koreanVisitDate, nextKoreanMidnight } from './dailyVisit';

it('한국 날짜 경계에서 하루씩 늘고 같은 날 중복 요청은 합친다', async () => {
  let now = new Date('2026-12-30T14:59:59Z');
  let release!: () => void;
  const record = vi.fn().mockImplementationOnce(() => new Promise<void>(resolve => { release = resolve; }))
    .mockResolvedValue(undefined);
  const visit = createDailyVisitReporter(record, () => now);
  const first = visit();
  const simultaneous = visit();
  await Promise.resolve();
  expect(record).toHaveBeenCalledTimes(1);
  release();
  await Promise.all([first, simultaneous]);
  await visit();
  expect(record).toHaveBeenCalledTimes(1);
  expect(koreanVisitDate(now)).toBe('2026-12-30');
  expect(nextKoreanMidnight(now)).toBe(1000);
  now = new Date('2026-12-30T15:00:00Z');
  await visit();
  expect(koreanVisitDate(now)).toBe('2026-12-31');
  expect(record).toHaveBeenCalledTimes(2);
});

it('자정을 넘겨 끝난 요청 뒤에 새 날짜의 방문을 한 번 더 보낸다', async () => {
  let now = new Date('2026-12-30T14:59:59Z');
  let release!: () => void;
  const record = vi.fn().mockImplementationOnce(() => new Promise<void>(resolve => { release = resolve; }))
    .mockResolvedValue(undefined);
  const visit = createDailyVisitReporter(record, () => now);
  const before = visit();
  await Promise.resolve();
  now = new Date('2026-12-30T15:00:00Z');
  const after = [visit(), visit()];
  release();
  await Promise.all([before, ...after]);
  expect(record).toHaveBeenCalledTimes(2);
});

it('실패한 방문은 성공으로 기억하지 않고 다음 방문에 재시도한다', async () => {
  const record = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue(undefined);
  const visit = createDailyVisitReporter(record);
  await expect(visit()).rejects.toThrow('offline');
  await visit();
  await visit();
  expect(record).toHaveBeenCalledTimes(2);
});
