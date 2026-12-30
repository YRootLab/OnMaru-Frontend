// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Command, Page, Planner } from '../application/planner';
import { useVisitDraft, useSchedule } from './usePlanner';

const day = { dayId: 'd', dayVersion: 3, date: '2027-01-01', stops: [] };
const page: Page = {
  roomId: 'room',
  meta: {
    planId: 'trip',
    title: 'Test',
    startDate: day.date,
    endDate: day.date,
    planRevision: 10,
    metaVersion: 4,
  },
  summary: [day],
  days: [day],
};
describe('visit confirmation', () => {
  it('retries an ambiguous write with the exact previewed operation and blocks duplicate submissions', async () => {
    const save = vi
      .fn<Planner['save']>()
      .mockRejectedValueOnce({ status: 503 })
      .mockImplementationOnce(async (_, command) => ({ opId: command.opId, planRevision: 11 }));
    const refresh = vi.fn();
    const preview = vi.fn(async (_: string, command: Command) => {
      const op = command.operations[0];
      if (op.type !== 'addVisit') throw Error();
      return {
        opId: command.opId,
        atRevision: 10,
        days: [{ dayId: 'd', visits: [{ visitKey: op.clientId, arrivalMin: 600, departureMin: 630 }] }],
      };
    });
    const api: Planner = {
      preview,
      save,
      read: vi.fn(),
      list: vi.fn(),
      search: vi.fn(),
      subscribe: vi.fn(),
      changes: vi.fn(),
    };
    const { result } = renderHook(() => useVisitDraft(api, 'trip', refresh));
    await act(async () => {
      await result.current.preview(
        page,
        day,
        { placeId: 'p-test', name: 'Place', address: '' },
        { stayMin: 30, fixedStartMin: null, costKrw: 4000, memo: null },
        [],
        false,
      );
    });
    await act(async () => {
      await Promise.all([result.current.save(), result.current.save()]);
    });
    expect(save).toHaveBeenCalledTimes(1);
    expect(result.current.uncertain).toBe(true);
    await act(async () => {
      await result.current.save();
    });
    expect(save.mock.calls[1][1]).toBe(preview.mock.calls[0][1]);
    expect(refresh).toHaveBeenCalledWith(11);
    expect(result.current.pending).toBeUndefined();
  });
});
describe('plan revision synchronization', () => {
  it('owns a single subscription and resets the revision floor for a different trip', async () => {
    const receivers: Parameters<Planner['subscribe']>[1][] = [];
    let active = 0;
    const roomMembers = vi.fn().mockResolvedValue([]);
    const api: Planner = {
      read: vi.fn(async (id: string) => ({
        ...page, meta: { ...page.meta, planId: id, planRevision: id === 'trip' ? 10 : 1 },
      })),
      roomMembers, changes: vi.fn(), list: vi.fn(), search: vi.fn(), preview: vi.fn(), save: vi.fn(),
      subscribe: (_, receive) => {
        expect(active++).toBe(0);
        receivers.push(receive);
        return () => { active--; };
      },
    };
    const trip = { ...page.meta, roomId: page.roomId };
    const hook = renderHook(value => useSchedule(api, value), { initialProps: trip });
    await act(async () => {
      receivers[0]({ type: 'welcome', self: 'me' });
      receivers[0]({ type: 'welcome', self: 'me' });
      receivers[0]({ type: 'ready', revision: 10, sessionId: 'first' });
    });
    expect(roomMembers).toHaveBeenCalledTimes(1);
    expect(hook.result.current.ready).toBe(true);
    hook.rerender(trip);
    expect(receivers).toHaveLength(1);
    hook.rerender({ ...trip, planId: 'other' });
    expect(hook.result.current.sessionId).toBeUndefined();
    expect(hook.result.current.page).toBeUndefined();
    await act(async () => {
      receivers[1]({ type: 'ready', revision: 1, sessionId: 'second' });
      receivers[0]({ type: 'head', revision: 11 });
      receivers[0]({ type: 'closed' });
    });
    expect(hook.result.current.sessionId).toBe('second');
    expect(hook.result.current.page?.meta.planRevision).toBe(1);
    expect(api.read).toHaveBeenCalledTimes(2);
    hook.unmount();
    expect(active).toBe(0);
  });

  function fixture() {
    let receive!: Parameters<Planner['subscribe']>[1];
    let revision = 10;
    const read = vi.fn(async () => ({ ...page, meta: { ...page.meta, planRevision: revision } }));
    const changes = vi.fn(async () => ({
      items: [{ revision: 11 }, { revision: 12 }],
      throughRevision: 12,
      hasMore: false,
    }));
    const api: Planner = {
      read,
      changes,
      subscribe: (_, cb) => {
        receive = cb;
        return () => {};
      },
      preview: vi.fn(),
      save: vi.fn(),
      list: vi.fn(),
      search: vi.fn(),
    };
    const trip = { ...page.meta, roomId: page.roomId };
    const hook = renderHook(() => useSchedule(api, trip));
    return {
      ...hook,
      read,
      changes,
      disconnect: () => receive({ type: 'closed' }),
      head: (n: number) => receive({ type: 'head', revision: n }),
      ready: () => receive({ type: 'ready', revision: 10, sessionId: 'session' }),
      advance: (n: number) => {
        revision = n;
      },
    };
  }
  it('keeps the exhausted socket state after REST refresh and reconnects only on a new session', async () => {
    vi.useFakeTimers();
    const f = fixture();
    try {
      await act(async () => f.ready());
      for (let attempt = 0; attempt <= 5; attempt++) {
        await act(async () => f.disconnect());
        if (attempt < 5) await act(async () => { await vi.advanceTimersByTimeAsync(1000 * 2 ** attempt); });
      }
      expect(f.result.current.link).toBe('failed');
      expect(f.result.current.page).toBeDefined();
      expect(f.result.current.ready).toBe(false);
      await act(async () => f.ready());
      expect(f.result.current.sessionId).toBeUndefined();
      await act(async () => f.result.current.reconnect());
      expect(f.result.current.link).toBe('connecting');
      await act(async () => f.ready());
      expect(f.result.current.ready).toBe(true);
    } finally {
      f.unmount();
      vi.useRealTimers();
    }
  });
  it('recovers immediately on network restoration and times out a missing PLAN_READY', async () => {
    vi.useFakeTimers();
    const f = fixture();
    try {
      await act(async () => f.ready());
      await act(async () => { window.dispatchEvent(new Event('offline')); });
      expect(f.result.current.ready).toBe(false);
      expect(f.result.current.sessionId).toBeUndefined();
      await act(async () => { window.dispatchEvent(new Event('online')); });
      expect(f.result.current.link).toBe('connecting');
      await act(async () => { await vi.advanceTimersByTimeAsync(15000); });
      expect(f.result.current.link).toBe('retrying');
      await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
      await act(async () => f.ready());
      expect(f.result.current.ready).toBe(true);
    } finally {
      f.unmount();
      vi.useRealTimers();
    }
  });
  it('clears the schedule after access is revoked while disconnected', async () => {
    const f = fixture();
    await act(async () => f.ready());
    expect(f.result.current.page).toBeDefined();
    f.read.mockRejectedValueOnce({ status: 403 });
    await act(async () => f.disconnect());
    expect(f.result.current.page).toBeUndefined();
    expect(f.result.current.ready).toBe(false);
    await act(async () => f.ready());
    expect(f.result.current.ready).toBe(false);
    f.unmount();
  });
  it.each(['HTTP first', 'WS first', 'simultaneous'])(
    'applies one authoritative snapshot per revision with %s',
    async (order) => {
      const f = fixture();
      await act(async () => f.ready());
      expect(f.result.current.ready).toBe(true);
      const baseline = f.read.mock.calls.length;
      f.advance(11);
      const http = () => f.result.current.refresh(11);
      const ws = () => f.head(11);
      await act(async () => {
        if (order === 'HTTP first') http();
        else ws();
        if (order === 'simultaneous') http();
      });
      await act(async () => {
        http();
        ws();
        f.head(10);
      });
      expect(f.read).toHaveBeenCalledTimes(baseline + 1);
      expect(f.result.current.page?.meta.planRevision).toBe(11);
      expect(f.result.current.ready).toBe(true);
      f.unmount();
    },
  );
  it.each([true, false])('recovers skipped revisions with continuous history %s', async (continuous) => {
    const f = fixture();
    await act(async () => f.ready());
    f.advance(12);
    if (!continuous) f.changes.mockRejectedValueOnce({ status: 410 });
    await act(async () => {
      f.head(12);
      f.head(12);
    });
    expect(f.changes).toHaveBeenCalledTimes(1);
    expect(f.changes).toHaveBeenCalledWith('trip', 10, expect.any(AbortSignal));
    const reads = f.read.mock.calls.length;
    await act(async () => f.head(11));
    expect(f.read).toHaveBeenCalledTimes(reads);
    expect(f.result.current.page?.meta.planRevision).toBe(12);
    expect(f.result.current.ready).toBe(true);
    f.unmount();
  });
});
