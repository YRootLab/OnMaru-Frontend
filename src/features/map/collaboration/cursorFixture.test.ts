// @vitest-environment jsdom
import { createElement, useLayoutEffect } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { MapCollabProvider, useCollab } from './MapCollabProvider';

vi.mock('./api', () => ({
  buildWsUrl: () => 'wss://map.invalid',
  mapCollabApi: {
    getSnapshot: async () => ({ pins: [], lastSeq: 0 }),
    getRoom: async () => ({ room: { id: 'room' }, members: [] }),
  },
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('measures cursor sends and non-cursor map consumer commits', async () => {
  class Socket {
    static OPEN = 1;
    static current: Socket;
    readyState = Socket.OPEN;
    onmessage?: (message: { data: string }) => void;
    send = vi.fn();
    close = vi.fn();
    constructor() { Socket.current = this; }
  }
  vi.stubGlobal('WebSocket', Socket);
  vi.useFakeTimers({ now: 1000 });
  let sendCursor: NonNullable<ReturnType<typeof useCollab>>['sendCursor'] | undefined;
  let commits = 0;
  function PinCount() {
    const context = useCollab();
    if (context) sendCursor = context.sendCursor;
    useLayoutEffect(() => { commits++; });
    return createElement('span', null, context?.pins.length);
  }
  render(createElement(MapCollabProvider, { roomId: 'room',
    children: createElement(PinCount),
  }));
  await act(async () => {});
  const socket = Socket.current;
  commits = 0;
  for (let index = 0; index < 100; index++) {
    vi.setSystemTime(1000 + index * 10);
    sendCursor?.(index / 100, index / 100);
    await act(async () => socket.onmessage?.({ data: JSON.stringify({ v: 1, type: 'CURSORS',
      payload: { cursors: [{ memberId: 'peer', lat: index / 100, lng: index / 100 }] },
    }) }));
  }
  expect(socket.send.mock.calls.length).toBeGreaterThan(0);
  expect(socket.send.mock.calls.length).toBeLessThanOrEqual(15);
  console.info(JSON.stringify({ mapCursorInputs: 100, inboundBatches: 100, cursorSends: socket.send.mock.calls.length, nonCursorCommits: commits }));
}, 30_000);
