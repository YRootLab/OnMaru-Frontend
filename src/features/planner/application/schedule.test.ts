import { describe, it, expect, vi } from 'vitest';
import { editVisit, readSchedule, type Day, type Page } from './planner';
const trip = {
  roomId: 'room',
  planId: 'trip',
  title: '일정',
  startDate: '2027-01-01',
  endDate: '2027-01-02',
};
const first: Day = {
  dayId: 'a',
  date: trip.startDate,
  dayVersion: 2,
  stops: [{ stopId: 'visit', stopVersion: 3, name: '장소', arrivalMin: null }],
};
const second: Day = { ...first, dayId: 'b', date: trip.endDate, stops: [] };
const page: Page = {
  roomId: trip.roomId,
  meta: { ...trip, planRevision: 5, metaVersion: 1 },
  summary: [first, second],
  days: [first],
};
describe('account schedule', () => {
  it('loads all days from the same revision in calendar order', async () => {
    const read = vi
      .fn()
      .mockResolvedValueOnce(page)
      .mockResolvedValueOnce({ ...page, days: [second] });
    const signal = new AbortController().signal;
    expect((await readSchedule({ read }, trip, signal)).days).toEqual([first, second]);
    expect(read).toHaveBeenLastCalledWith('trip', 'b', signal);
  });
  it('rejects a mixed revision before exposing the snapshot', async () => {
    const read = vi
      .fn()
      .mockResolvedValueOnce(page)
      .mockResolvedValueOnce({ ...page, meta: { ...page.meta, planRevision: 6 }, days: [second] });
    await expect(readSchedule({ read }, trip, new AbortController().signal)).rejects.toMatchObject({
      status: 409,
    });
  });
  it('rejects pagination without progress', async () => {
    const read = vi.fn().mockResolvedValue(page);
    await expect(readSchedule({ read }, trip, new AbortController().signal)).rejects.toThrow('Missing day');
    expect(read).toHaveBeenCalledTimes(2);
  });
  it('requires proof for the exact stop and sends version preconditions', () => {
    const input = { stayMin: 50, fixedStartMin: 600, costKrw: 4000, memo: null };
    const lease = { stopId: 'visit', sessionId: 'editing', leaseId: 'lock' };
    expect(() =>
      editVisit(page, first, 'visit', input, [{ ...lease, stopId: 'other' }], 'op', false),
    ).toThrow();
    expect(editVisit(page, first, 'visit', input, [lease], 'op', false)).toMatchObject({
      leaseProofs: [lease],
      opId: 'op',
      baseRevision: 5,
      expectedDayVersions: { a: 2 },
      operations: [{ type: 'updateVisit', expectedStopVersion: 3, stopId: 'visit', costKrw: 4000 }],
    });
    expect(editVisit(page, first, 'visit', input, [lease], 'op', true).operations[0]).toMatchObject({
      type: 'removeVisit',
      bridgeLeg: null,
    });
  });
});
