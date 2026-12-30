import { apiRequest, getApiV1BaseUrl, USE_MOCK, type ApiRequestOptions } from '@/lib/api/client';
import { isRecord } from '@/lib/api/errors';
import { createCursorChannel } from './cursorChannel';
import type { Planner, PlannerActions, RoomPlan, PlanAnswer, RoomMember } from '../application/planner';

function request<T>(path: string, options: ApiRequestOptions) {
  if (USE_MOCK) return Promise.reject(new Error('Planner API unavailable'));
  return apiRequest<T>(path, { cache: 'no-store', retry: false, ...options });
}

async function data<T>(path: string, options: ApiRequestOptions): Promise<T> {
  const result = await request<{ schemaVersion: string; data: T }>(path, options);
  if (result?.schemaVersion !== '1.2' || !isRecord(result.data))
    throw new Error('Invalid planner response');
  return result.data;
}

const plan = (id: string) => '/trip-plans/' + encodeURIComponent(id);

const roomPlan = (room: string) => '/map-rooms/' + encodeURIComponent(room) + '/trip-plans';
async function reference(room: string, options: ApiRequestOptions) {
  const ref = await data<RoomPlan>(roomPlan(room), options);
  if (ref.roomId !== room || typeof ref.planId !== 'string' || !ref.planId) throw Error('Invalid plan');
  return ref;
}
function validPlaces(items: PlanAnswer['items']) {
  return (
    Array.isArray(items) &&
    items.every(
      (p) => typeof p?.placeId === 'string' && typeof p.name === 'string' && typeof p.address === 'string',
    )
  );
}
const channels = new WeakMap<object, ReturnType<typeof createCursorChannel>>();
function forTrip(trip: object) {
  let linked = channels.get(trip);
  if (!linked) {
    linked = createCursorChannel();
    channels.set(trip, linked);
  }
  return linked;
}

export const plannerApi: PlannerActions = {
  async roomMembers(roomId, signal) {
    const result = await request<{ room: { id: string; status: string }; members: RoomMember[] }>(
      '/map-rooms/' + encodeURIComponent(roomId),
      { signal, headers: { 'X-Onmaru-Planner': '1' } },
    );
    if (
      result?.room?.id !== roomId ||
      result.room.status !== 'ACTIVE' ||
      !Array.isArray(result.members) ||
      result.members.length > 20 ||
      !result.members.every(
        (m) =>
          typeof m?.memberId === 'string' && m.memberId &&
          typeof m.displayName === 'string' && m.displayName.trim() &&
          typeof m.online === 'boolean' && (m.role === 'OWNER' || m.role === 'MEMBER'),
      )
    ) throw Error('Invalid room membership');
    return [...new Map(result.members.map((m) => [m.memberId, m])).values()];
  },
  cursors: trip => forTrip(trip).channel,
  async createRoom() {
    const result = await request<{ schemaVersion: string; room: { id: string } }>('/map-rooms', {
      method: 'POST',
      csrf: true,
      headers: { 'X-Onmaru-Planner': '1' },
    });
    if (result?.schemaVersion !== '1.2' || typeof result.room?.id !== 'string' || !result.room.id)
      throw Error('Invalid room');
    return result.room.id;
  },
  createPlan: (room, body) => reference(room, { method: 'POST', csrf: true, body }),
  findRoomPlan: (room) => reference(room, {}),
  async history(id, before, signal) {
    const result = await data<Awaited<ReturnType<PlannerActions['history']>>>(plan(id) + '/conversations', {
      params: { before },
      signal,
    });
    if (
      !Array.isArray(result.items) ||
      !result.items.every(
        (v) =>
          typeof v?.question === 'string' &&
          typeof v.response?.answer === 'string' &&
          validPlaces(v.response.items),
      )
    )
      throw Error('Invalid history');
    return result;
  },
  async ask(id, thread, body) {
    const result = await data<PlanAnswer>(
      plan(id) + '/conversations/' + encodeURIComponent(thread) + '/messages',
      { method: 'POST', csrf: true, body },
    );
    if (
      result.threadId !== thread ||
      result.opId !== body.opId ||
      typeof result.answer !== 'string' ||
      !validPlaces(result.items)
    )
      throw Error('Invalid answer');
    return result;
  },
  async suggest(id, dayId, query) {
    const result = await data<Awaited<ReturnType<PlannerActions['suggest']>>>(plan(id) + '/suggestions', {
      method: 'POST',
      csrf: true,
      body: { dayId, search: { query, page: 1 } },
    });
    if (result.dayId !== dayId || !validPlaces(result.items)) throw Error('Invalid suggestions');
    return result;
  },
  async list(cursor, signal) {
    const result = await data<Awaited<ReturnType<Planner['list']>>>('/me/trip-plans', {
      params: { cursor },
      signal,
    });
    if (
      !Array.isArray(result.items) ||
      !result.items.every(
        (trip) =>
          typeof trip?.title === 'string' &&
          typeof trip.planId === 'string' &&
          typeof trip.roomId === 'string' &&
          typeof trip.startDate === 'string' &&
          typeof trip.endDate === 'string',
      )
    )
      throw Error('Invalid trip list');
    return result;
  },
  read: (id, day, signal) => data(plan(id), { params: { anchorDayId: day, limit: 7 }, signal }),
  async search(query, page, signal) {
    const result = await request<Awaited<ReturnType<Planner['search']>>>('/planner/places/catalog/search', {
      method: 'POST',
      csrf: true,
      body: { query, page },
      signal,
    });
    if (
      !Array.isArray(result?.items) ||
      !result.items.every(
        (place) =>
          typeof place?.placeId === 'string' &&
          typeof place.name === 'string' &&
          typeof place.address === 'string',
      )
    )
      throw Error('Invalid catalog response');
    return result;
  },
  preview: (id, body) => data(plan(id) + '/preview', { method: 'POST', csrf: true, body }),
  save: (id, body) => data(plan(id) + '/commands', { method: 'POST', csrf: true, body }),
  changes: (id, after, signal) => data(plan(id) + '/changes', { params: { after, limit: 100 }, signal }),
  subscribe(trip, receive) {
    let socket: WebSocket;
    try {
      const url = new URL(process.env.NEXT_PUBLIC_PLANNER_WS_API_URL || getApiV1BaseUrl());
      if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
        throw new Error('Invalid planner origin');
      }
      url.protocol = 'wss:';
      url.pathname =
        url.pathname.replace(/\/$/, '').replace(/\/api\/v1$/, '') +
        '/api/v1/map-rooms/' +
        encodeURIComponent(trip.roomId) +
        '/ws';
      url.searchParams.set('planner', '1');
      socket = new WebSocket(url);
    } catch {
      queueMicrotask(() => receive({ type: 'closed' }));
      return () => {};
    }
    let welcomed = false;
    const pointers = forTrip(trip);
    let self = '';
    socket.onclose = () => {
      pointers.detach(socket);
      receive({ type: 'closed' });
    };
    socket.onmessage = ({ data: raw }) => {
      if (typeof raw !== 'string') return;
      let frame: unknown;
      try {
        frame = JSON.parse(raw);
      } catch {
        return;
      }
      if (!isRecord(frame) || frame.v !== 1 || !isRecord(frame.payload)) return;
      if (frame.type === 'WELCOME') {
        welcomed = isRecord(frame.payload.room) && frame.payload.room.id === trip.roomId;
        const me = frame.payload.me;
        self = welcomed && isRecord(me) && typeof me.memberId === 'string' ? me.memberId : '';
        if (self) receive({ type: 'welcome', self });
        return;
      }
      if (!welcomed || (frame.payload.roomId !== undefined && frame.payload.roomId !== trip.roomId)) return;
      if (frame.type === 'PRESENCE') {
        const { memberId, online } = frame.payload;
        if (typeof memberId !== 'string' || !memberId || typeof online !== 'boolean') return;
        pointers.presence(socket, memberId, online);
        receive({ type: 'presence', memberId, online });
        return;
      }
      if (frame.type === 'EVENT' && frame.payload.eventType === 'MEMBER_JOINED') {
        receive({ type: 'membersChanged' });
        return;
      }
      if (welcomed && frame.type === 'CURSORS') {
        pointers.receive(socket, frame.payload.cursors);
        return;
      }
      const { planId, roomId, revision, sessionId } = frame.payload;
      if (
        !welcomed ||
        planId !== trip.planId ||
        typeof revision !== 'number' ||
        !Number.isSafeInteger(revision) ||
        revision < 1
      )
        return;
      if (
        frame.type === 'PLAN_READY' &&
        roomId === trip.roomId &&
        typeof sessionId === 'string' &&
        sessionId
      ) {
        if (self) pointers.attach(socket, self);
        receive({ type: 'ready', revision, sessionId });
      }
      if (roomId !== undefined && roomId !== trip.roomId) return;
      if (frame.type === 'PLAN_HEAD' || frame.type === 'PLAN_CHANGED') receive({ type: 'head', revision });
    };
    return () => {
      pointers.detach(socket);
      socket.onmessage = socket.onclose = null;
      socket.close();
    };
  },
};
