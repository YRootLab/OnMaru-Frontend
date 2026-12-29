import { describe, expect, it, vi } from 'vitest';
import { appendVisit, catchUp, type Day, type Page, type Planner } from './planner';

describe('planner commands', () => {
  it('anchors a new visit to the last stop and preserves the catalog revision', () => {
    const day: Day = { dayId: 'today', dayVersion: 7, date: '2027-01-01',
      stops: [{ stopId: 'previous-visit', name: 'First visit', arrivalMin: 600 }] };
    const page: Page = { roomId: 'room', meta: {
      planId: 'trip', title: 'Trip', startDate: day.date, endDate: day.date, planRevision: 41, metaVersion: 2,
    }, summary: [day], days: [day] };
    expect(appendVisit(page, day, {
      placeId: 'p-catalog', name: 'Place', address: 'Address', catalogRevisionId: 'publication',
    }, 30, 650, 'operation', 'new-visit')).toMatchObject({
      opId: 'operation', baseRevision: 41, expectedMetaVersion: 2, expectedDayVersions: { today: 7 },
      operations: [{ clientId: 'new-visit', anchor: { afterStopId: 'previous-visit', beforeStopId: null },
        place: { placeId: 'p-catalog', catalogRevisionId: 'publication' }, fixedStartMin: 650 }],
    });
  });

  it('follows the change cursor and stops at a history discontinuity', async () => {
    const changes = vi.fn<Planner['changes']>()
      .mockResolvedValueOnce({ items: [{ revision: 42 }], throughRevision: 42, hasMore: true })
      .mockResolvedValueOnce({ items: [{ revision: 44 }], throughRevision: 44, hasMore: true });
    const signal = new AbortController().signal;
    await catchUp({ changes }, 'trip', 41, 45, signal);
    expect(changes.mock.calls).toEqual([['trip', 41, signal], ['trip', 42, signal]]);
  });

  it('reads the last history page when the first page ends immediately before the target', async () => {
    const changes = vi.fn<Planner['changes']>()
      .mockResolvedValueOnce({ items: [{ revision: 42 }], throughRevision: 42, hasMore: true })
      .mockResolvedValueOnce({ items: [{ revision: 43 }], throughRevision: 43, hasMore: false });
    const signal = new AbortController().signal;
    await catchUp({ changes }, 'trip', 41, 43, signal);
    expect(changes.mock.calls).toEqual([['trip', 41, signal], ['trip', 42, signal]]);
  });
});
