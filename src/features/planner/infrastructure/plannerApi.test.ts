import { afterEach, describe, expect, it, vi } from 'vitest';

const { apiRequest } = vi.hoisted(() => ({ apiRequest: vi.fn() }));
vi.mock('@/lib/api/client', () => ({
  apiRequest, USE_MOCK: false, getApiV1BaseUrl: () => 'https://planner.invalid/api/v1',
}));

import { plannerApi } from './plannerApi';

afterEach(() => vi.resetAllMocks());

describe('production planner adapter', () => {
  it('requires the documented private response envelope', async () => {
    apiRequest.mockResolvedValueOnce('<html>Sign in</html>');
    await expect(plannerApi.list()).rejects.toThrow('Invalid planner response');
    expect(apiRequest).toHaveBeenCalledWith('/me/trip-plans', expect.objectContaining({
      cache: 'no-store', retry: false,
    }));
  });

  it('waits for a room welcome and accepts revisions for the selected trip', () => {
    class TestSocket {
      static latest: TestSocket;
      onclose: ((event: Event) => void) | null = null;
      onmessage: ((event: { data: string }) => void) | null = null;
      close = vi.fn();
      constructor(public url: URL) { TestSocket.latest = this; }
      sendFrame(type: string, payload: object) {
        this.onmessage?.({ data: JSON.stringify({ v: 1, type, payload }) });
      }
    }
    vi.stubGlobal('WebSocket', TestSocket);
    try {
      const receive = vi.fn();
      const close = plannerApi.subscribe({
        roomId: 'selected-room', planId: 'selected-trip', title: 'Trip', startDate: '', endDate: '',
      }, receive);
      const socket = TestSocket.latest;
      expect(socket.url.href).toBe('wss://planner.invalid/api/v1/map-rooms/selected-room/ws?planner=1');
      const ready = { roomId: 'selected-room', planId: 'selected-trip', revision: 41, sessionId: 'session' };
      socket.sendFrame('PLAN_READY', ready);
      expect(receive).not.toHaveBeenCalled();
      socket.sendFrame('WELCOME', { room: { id: 'selected-room' } });
      socket.sendFrame('PLAN_READY', ready);
      socket.sendFrame('PLAN_CHANGED', { planId: 'other-trip', revision: 42 });
      socket.sendFrame('PLAN_HEAD', { planId: 'selected-trip', revision: 43 });
      expect(receive.mock.calls).toEqual([[{ type: 'ready', revision: 41 }], [{ type: 'head', revision: 43 }]]);
      socket.sendFrame('EVENT', { eventType: 'ROOM_CLOSED', seq: 50 });
      expect(receive).toHaveBeenLastCalledWith({ type: 'ended' });
      close();
      expect(socket.close).toHaveBeenCalledOnce();
      socket.sendFrame('PLAN_HEAD', { planId: 'selected-trip', revision: 44 });
      expect(receive).toHaveBeenCalledTimes(3);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
