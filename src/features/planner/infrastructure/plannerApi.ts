import { apiRequest, getApiV1BaseUrl, USE_MOCK, type ApiRequestOptions } from '@/lib/api/client';
import { isRecord } from '@/lib/api/errors';
import type { Planner } from '../application/planner';

function request<T>(path: string, options: ApiRequestOptions) {
  if (USE_MOCK) return Promise.reject(new Error('Planner API unavailable'));
  return apiRequest<T>(path, { cache: 'no-store', retry: false, ...options });
}

async function data<T>(path: string, options: ApiRequestOptions): Promise<T> {
  const result = await request<{ schemaVersion: string; data: T }>(path, options);
  if (result?.schemaVersion !== '1.2' || !isRecord(result.data)) throw new Error('Invalid planner response');
  return result.data;
}

const plan = (id: string) => '/trip-plans/' + encodeURIComponent(id);

export const plannerApi: Planner = {
  list: (cursor, signal) => data('/me/trip-plans', { params: { cursor }, signal }),
  read: (id, day, signal) => data(plan(id), { params: { anchorDayId: day, limit: 7 }, signal }),
  search: (query, page, signal) => request('/planner/places/catalog/search', {
    method: 'POST', csrf: true, body: { query, page }, signal,
  }),
  preview: (id, body) => data(plan(id) + '/preview', { method: 'POST', csrf: true, body }),
  save: (id, body) => data(plan(id) + '/commands', { method: 'POST', csrf: true, body }),
  changes: (id, after, signal) => data(plan(id) + '/changes', { params: { after, limit: 100 }, signal }),
  subscribe(trip, receive) {
    let active = true;
    let socket: WebSocket;
    try {
      const url = new URL(process.env.NEXT_PUBLIC_PLANNER_WS_API_URL || getApiV1BaseUrl());
      if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) {
        throw new Error('Invalid planner origin');
      }
      url.protocol = 'wss:';
      url.pathname = url.pathname.replace(/\/$/, '').replace(/\/api\/v1$/, '')
        + '/api/v1/map-rooms/' + encodeURIComponent(trip.roomId) + '/ws';
      url.searchParams.set('planner', '1');
      socket = new WebSocket(url);
    } catch {
      queueMicrotask(() => { if (active) receive({ type: 'closed' }); });
      return () => { active = false; };
    }
    let welcomed = false;
    socket.onclose = () => receive({ type: 'closed' });
    socket.onmessage = ({ data: raw }) => {
      if (typeof raw !== 'string') return;
      let frame: unknown;
      try { frame = JSON.parse(raw); } catch { return; }
      if (!isRecord(frame) || frame.v !== 1 || !isRecord(frame.payload)) return;
      if (frame.type === 'WELCOME') welcomed = isRecord(frame.payload.room) && frame.payload.room.id === trip.roomId;
      if (welcomed && ((frame.type === 'EVENT' && frame.payload.eventType === 'ROOM_CLOSED')
        || (frame.type === 'ERROR' && (frame.payload.code === 'ROOM_CLOSED' || frame.payload.code === 'ROOM_EXPIRED')))) {
        receive({ type: 'ended' });
        return;
      }
      const { planId, roomId, revision, sessionId } = frame.payload;
      if (!welcomed || planId !== trip.planId || typeof revision !== 'number'
        || !Number.isSafeInteger(revision) || revision < 1) return;
      if (frame.type === 'PLAN_READY' && roomId === trip.roomId && typeof sessionId === 'string') {
        receive({ type: 'ready', revision });
      }
      if (frame.type === 'PLAN_HEAD' || frame.type === 'PLAN_CHANGED') receive({ type: 'head', revision });
    };
    return () => {
      socket.onmessage = socket.onclose = null;
      socket.close();
    };
  },
};
