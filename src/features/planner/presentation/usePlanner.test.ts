// @vitest-environment jsdom
import { createElement, Profiler } from 'react';
import { act, cleanup, fireEvent, render, renderHook, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import type { Page, Planner, Signal, Trip } from '../application/planner';
import { useSchedule } from './usePlanner';
import { PlannerScreen } from './PlannerScreen';

const trip: Trip = { planId: 'trip', roomId: 'room', title: 'Trip', startDate: '2027-01-01', endDate: '2027-03-01' };

function fixture(dayCount = 14) {
  const summary = Array.from({ length: dayCount }, (_, index) => ({ dayId: `day-${index}`, date: new Date(Date.UTC(2027, 0, index + 1)).toISOString().slice(0, 10) }));
  let snapshotRevision = 41;
  const page = (): Page => ({ roomId: trip.roomId, meta: { ...trip, metaVersion: 1, planRevision: snapshotRevision }, summary,
    days: summary.slice(0, 7).map(day => ({ ...day, dayVersion: 1, stops: snapshotRevision > 41 ? [{ stopId: 'visit', name: 'Museum', arrivalMin: 600 }] : [] })) });
  const sockets: { emit: (event: Signal) => void; stop: ReturnType<typeof vi.fn> }[] = [];
  const read = vi.fn<Planner['read']>(async () => page());
  const changes = vi.fn<Planner['changes']>();
  const api: Planner = {
    read, changes, list: vi.fn(), search: vi.fn(), preview: vi.fn(), save: vi.fn(),
    subscribe(_trip, emit) {
      const stop = vi.fn();
      sockets.push({ emit, stop });
      return stop;
    },
  };
  return { api, read, changes, sockets, page, advance: (revision: number) => { snapshotRevision = revision; } };
}

afterEach(() => { cleanup(); vi.useRealTimers(); });

it('recovers a gap and a reconnect, discards stale signals, and stops pending work on unmount', async () => {
  vi.useFakeTimers();
  const f = fixture();
  const { result, unmount } = renderHook(() => useSchedule(f.api, trip));
  await act(async () => {});
  const first = f.sockets[0];
  await act(async () => first.emit({ type: 'ready', revision: 41 }));
  expect(result.current.ready).toBe(true);
  f.advance(43);
  f.changes.mockRejectedValueOnce({ status: 410 });
  await act(async () => first.emit({ type: 'head', revision: 43 }));
  expect(f.changes).toHaveBeenCalledWith('trip', 41, expect.any(AbortSignal));
  expect(result.current.page?.meta.planRevision).toBe(43);
  f.read.mockClear();
  await act(async () => first.emit({ type: 'head', revision: 42 }));
  expect(f.read).not.toHaveBeenCalled();
  await act(async () => first.emit({ type: 'closed' }));
  expect(result.current.ready).toBe(false);
  await act(async () => vi.advanceTimersByTime(1000));
  expect(first.stop).toHaveBeenCalledOnce();
  const second = f.sockets[1];
  f.advance(44);
  await act(async () => second.emit({ type: 'ready', revision: 44 }));
  expect(result.current.page?.meta.planRevision).toBe(44);
  expect(result.current.ready).toBe(true);
  f.read.mockClear();
  await act(async () => first.emit({ type: 'head', revision: 90 }));
  expect(f.read).not.toHaveBeenCalled();

  let finish!: (value: Page) => void;
  f.read.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  await act(async () => second.emit({ type: 'head', revision: 45 }));
  const signal = f.read.mock.lastCall?.[2];
  unmount();
  expect(signal?.aborted).toBe(true);
  expect(second.stop).toHaveBeenCalledOnce();
  await act(async () => { second.emit({ type: 'closed' }); finish(f.page()); });
  await act(async () => vi.runAllTimersAsync());
  expect(f.sockets).toHaveLength(2);
});

it('keeps the confirmed schedule visible until the announced revision can be read', async () => {
  const f = fixture();
  const { result } = renderHook(() => useSchedule(f.api, trip));
  await act(async () => {});
  const socket = f.sockets[0];
  await act(async () => socket.emit({ type: 'ready', revision: 41 }));
  const confirmed = result.current.page;
  await act(async () => socket.emit({ type: 'head', revision: 42 }));
  expect(result.current.page).toBe(confirmed);
  expect(result.current.ready).toBe(false);
  f.advance(42);
  await act(async () => socket.emit({ type: 'head', revision: 42 }));
  expect(result.current.page?.meta.planRevision).toBe(42);
  expect(result.current.ready).toBe(true);
});

it('clears the plan and cancels reconnect when membership revalidation fails', async () => {
  vi.useFakeTimers();
  const f = fixture();
  const { result } = renderHook(() => useSchedule(f.api, trip));
  await act(async () => {});
  const socket = f.sockets[0];
  await act(async () => socket.emit({ type: 'ready', revision: 41 }));
  f.read.mockRejectedValueOnce({ status: 403 });
  await act(async () => socket.emit({ type: 'closed' }));
  expect(result.current.page).toBeUndefined();
  expect(result.current.error).toContain('403');
  await act(async () => vi.runAllTimersAsync());
  expect(f.sockets).toHaveLength(1);
});

it('shows one confirmed schedule row and clears the screen when the room ends', async () => {
  const f = fixture();
  vi.mocked(f.api.list).mockResolvedValue({ items: [trip], nextCursor: null });
  render(createElement(PlannerScreen, { api: f.api, loginHref: '/login' }));
  fireEvent.click(await screen.findByRole('button', { name: /^Trip/ }));
  const socket = f.sockets[0];
  await act(async () => socket.emit({ type: 'ready', revision: 41 }));
  expect(screen.getByText('Live editing connected')).toBeTruthy();
  f.advance(42);
  await act(async () => {
    socket.emit({ type: 'head', revision: 42 });
    socket.emit({ type: 'head', revision: 42 });
  });
  expect(screen.getAllByText('10:00 Museum')).toHaveLength(1);
  await act(async () => socket.emit({ type: 'ended' }));
  expect(screen.queryByText('10:00 Museum')).toBeNull();
  expect(screen.getByRole('alert').textContent).toBe('This planner room is no longer available.');
  expect(socket.stop).toHaveBeenCalledOnce();
});

it('measures duplicate notifications through schedule projection', async () => {
  for (const days of [14, 60]) {
    const durations: number[] = [];
    let commits = 0;
    let reads = 0;
    let projectedUpdates = 0;
    for (let sample = 0; sample < 30; sample++) {
      const f = fixture(days);
      function Projection() {
        const { page } = useSchedule(f.api, trip);
        return createElement('ol', null, page?.days[0].stops.map(stop => createElement('li', { key: stop.stopId }, stop.name)));
      }
      let start: number | undefined;
      const view = render(createElement(Profiler, { id: 'schedule', onRender: () => {
        if (start !== undefined) commits++;
        if (start !== undefined && durations.length === sample && screen.queryByText('Museum')) {
          projectedUpdates++;
          durations.push(performance.now() - start);
        }
      } }, createElement(Projection)));
      await act(async () => {});
      const socket = f.sockets[0];
      await act(async () => socket.emit({ type: 'ready', revision: 41 }));
      f.read.mockClear();
      f.advance(42);
      await act(async () => {
        start = performance.now();
        for (let duplicate = 0; duplicate < 100; duplicate++) socket.emit({ type: 'head', revision: 42 });
      });
      reads += f.read.mock.calls.length;
      expect(screen.getAllByText('Museum')).toHaveLength(1);
      view.unmount();
    }
    expect(durations).toHaveLength(30);
    durations.sort((a, b) => a - b);
    console.info(JSON.stringify({ days, samples: 30, notifications: 3000, reads, projectedUpdates, commits, cursorSends: null,
      p50Ms: durations[14], p95Ms: durations[28] }));
  }
}, 30_000);
