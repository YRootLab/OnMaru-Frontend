// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest';
import { createCursorChannel } from '@/features/planner/infrastructure/cursorChannel';
import { bindMapCursors } from './mapCursors';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('merges by member, ignores self and malformed pairs and drops stale sockets', () => {
  const link = createCursorChannel();
  const first = {} as WebSocket;
  const second = {} as WebSocket;
  const update = vi.fn();
  const off = link.channel.listen(update);
  link.attach(first, 'self');
  const peer = { memberId: 'peer', displayName: 'Guest', lat: 1, lng: 1 };
  link.receive(first, [peer, { ...peer, lat: 2 }, { ...peer, memberId: 'self' }]);
  expect(update).toHaveBeenCalledTimes(2);
  expect(update.mock.lastCall?.[0].position.lat).toBe(2);
  link.receive(first, [{ ...peer, lng: null }, { ...peer, lat: 95 }]);
  expect(update).toHaveBeenCalledTimes(2);
  link.attach(second, 'self');
  link.detach(first);
  link.receive(first, [peer]);
  expect(update.mock.lastCall?.[0]).toBeNull();
  link.receive(second, [{ ...peer, lat: null, lng: null }]);
  expect(update.mock.lastCall?.[0].position).toBeNull();
  off();
  link.detach(second);
  expect(update).toHaveBeenCalledTimes(4);
});

it('limits map movement to 15 sends per second and cancels pending movement on leave', () => {
  vi.useFakeTimers();
  const event = { addListener: vi.fn(), removeListener: vi.fn() };
  vi.stubGlobal('kakao', { maps: { event, CustomOverlay: class {} } });
  const send = vi.fn();
  const link = createCursorChannel();
  const socket = { readyState: 1, bufferedAmount: 0, send } as unknown as WebSocket;
  const canvas = document.createElement('div');
  const stop = bindMapCursors({}, canvas, link.channel, 'peer');
  const move = event.addListener.mock.calls[0][2];
  link.attach(socket, 'self');
  for (let i = 0; i < 100; i++) {
    move({ latLng: { getLat: () => i / 100, getLng: () => 0 } });
    vi.advanceTimersByTime(10);
  }
  expect(send).toHaveBeenCalledTimes(15);
  canvas.dispatchEvent(new Event('pointerleave'));
  vi.advanceTimersByTime(500);
  expect(send).toHaveBeenCalledTimes(16);
  expect(JSON.parse(send.mock.lastCall?.[0]).payload).toEqual({ lat: null, lng: null });
  stop?.();
  expect(event.removeListener).toHaveBeenCalledTimes(1);
});
