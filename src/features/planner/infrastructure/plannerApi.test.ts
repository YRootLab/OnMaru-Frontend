import { afterEach, describe, expect, it, vi } from 'vitest';

const { apiRequest } = vi.hoisted(() => ({ apiRequest: vi.fn() }));
vi.mock('@/lib/api/client', () => ({
  apiRequest,
  USE_MOCK: false,
  getApiV1BaseUrl: () => 'https://planner.invalid/api/v1',
}));

import { plannerApi } from './plannerApi';

afterEach(() => vi.resetAllMocks());

describe('production planner adapter', () => {
  it('requires the documented private response envelope', async () => {
    apiRequest.mockResolvedValueOnce('<html>Sign in</html>');
    await expect(plannerApi.list()).rejects.toThrow('Invalid planner response');
    expect(apiRequest).toHaveBeenCalledWith(
      '/me/trip-plans',
      expect.objectContaining({
        cache: 'no-store',
        retry: false,
      }),
    );
  });

  it('waits for a room welcome and accepts revisions for the selected trip', () => {
    class TestSocket {
      static latest: TestSocket;
      onclose: ((event: Event) => void) | null = null;
      onmessage: ((event: { data: string }) => void) | null = null;
      close = vi.fn();
      constructor(public url: URL) {
        TestSocket.latest = this;
      }
      sendFrame(type: string, payload: object) {
        this.onmessage?.({ data: JSON.stringify({ v: 1, type, payload }) });
      }
    }
    vi.stubEnv('NEXT_PUBLIC_PLANNER_WS_API_URL', '');
    vi.stubGlobal('WebSocket', TestSocket);
    try {
      const receive = vi.fn();
      const close = plannerApi.subscribe(
        {
          roomId: 'selected-room',
          planId: 'selected-trip',
          title: 'Trip',
          startDate: '',
          endDate: '',
        },
        receive,
      );
      const socket = TestSocket.latest;
      expect(socket.url.href).toBe('wss://planner.invalid/api/v1/map-rooms/selected-room/ws?planner=1');
      const ready = {
        roomId: 'selected-room',
        planId: 'selected-trip',
        revision: 41,
        sessionId: 'session',
      };
      socket.sendFrame('PLAN_READY', ready);
      expect(receive).not.toHaveBeenCalled();
      socket.sendFrame('WELCOME', { room: { id: 'selected-room' } });
      socket.sendFrame('PLAN_READY', ready);
      socket.sendFrame('PLAN_CHANGED', { planId: 'other-trip', revision: 42 });
      socket.sendFrame('PLAN_HEAD', { planId: 'selected-trip', revision: 43 });
      expect(receive.mock.calls).toEqual([
        [{ type: 'ready', revision: 41, sessionId: 'session' }],
        [{ type: 'head', revision: 43 }],
      ]);
      receive.mockClear();
      socket.sendFrame('WELCOME', { room: { id: 'selected-room' }, me: { memberId: 'self' } });
      socket.sendFrame('EVENT', { eventType: 'MEMBER_JOINED' });
      socket.sendFrame('PRESENCE', { memberId: 'peer', online: true });
      socket.sendFrame('PRESENCE', { roomId: 'wrong-room', memberId: 'peer', online: false });
      socket.sendFrame('PRESENCE', { memberId: 'peer', online: 'false' });
      socket.sendFrame('PRESENCE', { memberId: 'peer', online: false });
      expect(receive.mock.calls).toEqual([
        [{ type: 'welcome', self: 'self' }],
        [{ type: 'membersChanged' }],
        [{ type: 'presence', memberId: 'peer', online: true }],
        [{ type: 'presence', memberId: 'peer', online: false }],
      ]);
      close();
      expect(socket.close).toHaveBeenCalledOnce();
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
    }
  });
});

describe('planner room and private conversation contracts', () => {
  it('creates a planner room, discards the invite and recovers the plan reference by room', async () => {
    const envelope = { schemaVersion: '1.2', data: { planId: 'plan', roomId: 'room', planRevision: 1 } };
    apiRequest
      .mockResolvedValueOnce({ schemaVersion: '1.2', room: { id: 'room' } })
      .mockResolvedValueOnce(envelope)
      .mockResolvedValueOnce(envelope);
    const room = await plannerApi.createRoom();
    expect(room).toBe('room');
    expect(apiRequest).toHaveBeenCalledWith(
      '/map-rooms',
      expect.objectContaining({
        headers: { 'X-Onmaru-Planner': '1' },
        csrf: true,
        method: 'POST',
        retry: false,
      }),
    );
    const ref = await plannerApi.createPlan(room, {
      opId: 'create',
      title: 'Trip',
      startDate: '2027-01-01',
      endDate: '2027-01-02',
      timeZone: 'Asia/Seoul',
    });
    expect(await plannerApi.findRoomPlan(room)).toEqual(ref);
    expect(apiRequest).toHaveBeenLastCalledWith(
      '/map-rooms/room/trip-plans',
      expect.objectContaining({ retry: false }),
    );
  });

  it('forwards the exact history cursor and rejects a response to a different operation', async () => {
    const before = '9007199254740993';
    apiRequest
      .mockResolvedValueOnce({ schemaVersion: '1.2', data: { items: [], nextCursor: null } })
      .mockResolvedValueOnce({
        schemaVersion: '1.2',
        data: { opId: 'other', threadId: 'thread', answer: 'Answer', items: [] },
      });
    await plannerApi.history('plan', before);
    expect(apiRequest).toHaveBeenCalledWith(
      '/trip-plans/plan/conversations',
      expect.objectContaining({ params: { before } }),
    );
    await expect(
      plannerApi.ask('plan', 'thread', {
        opId: 'mine',
        dayId: 'day',
        question: 'Hanok',
        search: { query: 'Hanok', page: 1 },
      }),
    ).rejects.toThrow('Invalid answer');
  });
});
