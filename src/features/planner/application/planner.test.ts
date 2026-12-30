import { describe, expect, it, vi } from 'vitest';
import { appendVisit, catchUp, manualVisit, type Day, type Page, type Planner } from './planner';

describe('planner commands', () => {
  it('submits manually entered names without a fabricated catalog ID, revision or coordinates', () => {
    const day: Day = { dayId: 'day', dayVersion: 1, date: '2027-02-01', stops: [] };
    const page: Page = {
      roomId: 'room',
      meta: {
        planId: 'plan', title: 'Trip', startDate: day.date, endDate: day.date, planRevision: 2, metaVersion: 1,
      },
      days: [day],
      summary: [day],
    };
    const visit = manualVisit('  경기전  ');
    expect(visit).toBeDefined();
    const command = appendVisit(page, day, visit!, 30, null, 'operation', 'visit');
    expect(command.operations[0].place).toStrictEqual({
      custom: { name: '경기전', kind: 'OTHER', point: null },
    });
    const point = { lat: 36.3, lng: 127.4 };
    const located = appendVisit(page, day, { ...visit!, point }, 30, null, 'op2', 'visit2');
    expect(located.operations[0].place).toStrictEqual({ custom: { name: '경기전', kind: 'OTHER', point } });
    expect(manualVisit('  ')).toBeUndefined();
    expect(manualVisit('a'.repeat(81))).toBeUndefined();
    expect(manualVisit('a\u0000b')).toBeUndefined();
  });

  it('anchors a new visit to the last stop and preserves the catalog revision', () => {
    const day: Day = {
      dayId: 'today',
      dayVersion: 7,
      date: '2027-01-01',
      stops: [{ stopId: 'previous-visit', name: 'First visit', arrivalMin: 600 }],
    };
    const page: Page = {
      roomId: 'room',
      meta: {
        planId: 'trip',
        title: 'Trip',
        startDate: day.date,
        endDate: day.date,
        planRevision: 41,
        metaVersion: 2,
      },
      summary: [day],
      days: [day],
    };
    expect(
      appendVisit(
        page,
        day,
        {
          placeId: 'p-catalog',
          name: 'Place',
          address: 'Address',
          catalogRevisionId: 'publication',
        },
        30,
        650,
        'operation',
        'new-visit',
      ),
    ).toMatchObject({
      opId: 'operation',
      baseRevision: 41,
      expectedMetaVersion: 2,
      expectedDayVersions: { today: 7 },
      operations: [
        {
          clientId: 'new-visit',
          anchor: { afterStopId: 'previous-visit', beforeStopId: null },
          place: { placeId: 'p-catalog', catalogRevisionId: 'publication' },
          fixedStartMin: 650,
        },
      ],
    });
  });

  it('follows the change cursor and stops at a history discontinuity', async () => {
    const changes = vi
      .fn<Planner['changes']>()
      .mockResolvedValueOnce({ items: [{ revision: 42 }], throughRevision: 42, hasMore: true })
      .mockResolvedValueOnce({ items: [{ revision: 44 }], throughRevision: 44, hasMore: true });
    const signal = new AbortController().signal;
    await catchUp({ changes }, 'trip', 41, 45, signal);
    expect(changes.mock.calls).toEqual([
      ['trip', 41, signal],
      ['trip', 42, signal],
    ]);
  });
});
