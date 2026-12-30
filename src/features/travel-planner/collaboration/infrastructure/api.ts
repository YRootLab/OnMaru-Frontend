import { apiRequest, USE_MOCK, type ApiRequestOptions } from '@/lib/api/client';
import type {
  RoomDetailResponse,
  JoinRoomResponse,
  InviteResponse,
} from '@/features/map/collaboration/types';
import { validToken, type Collaboration, type Lease, type Change } from '../application/contracts';
import { issued, remember } from './issued';

function id(value: string) {
  if (!/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(value)) throw Error();
  return value;
}

async function request<T>(path: string, options: ApiRequestOptions = {}) {
  if (USE_MOCK) throw Error();
  return apiRequest<T>(path, {
    cache: 'no-store',
    retry: false,
    csrf: !!options.method,
    ...options,
    headers: { ...(path.startsWith('/map-rooms/') ? { 'X-Onmaru-Planner': '1' } : {}), ...options.headers },
  });
}

async function data<T>(path: string, options?: ApiRequestOptions) {
  const result = await request<{ schemaVersion: string; data: T }>(path, options);
  if (result.schemaVersion !== '1.2' || !result.data) throw Error();
  return result.data;
}

const room = (key: string) => '/map-rooms/' + id(key);
const plan = (key: string) => '/trip-plans/' + id(key);
const lease = (key: string, stop: string) => plan(key) + '/stops/' + id(stop) + '/lease';

export const api: Collaboration = {
  issued,
  async members(key) {
    const result = await request<RoomDetailResponse>(room(key));
    if (
      result.room.id !== key ||
      result.room.status !== 'ACTIVE' ||
      !result.members.every((m) => typeof m.displayName === 'string' && id(m.memberId))
    )
      throw Error();
    return { members: result.members, owner: result.room.role === 'OWNER' };
  },
  async manage(key, action) {
    if (action.type === 'transfer')
      return request<void>(room(key) + '/owner', { method: 'PUT', body: { memberId: id(action.memberId) } });
    const suffix =
      action.type === 'remove'
        ? '/members/' + id(action.memberId)
        : action.type === 'leave'
          ? '/members/me'
          : '';
    await request<void>(room(key) + suffix, { method: 'DELETE' });
  },
  async memo(key, stop, body) {
    const receipt = await data<{ opId: string; planId: string; planRevision: number }>(
      plan(key) + '/stops/' + id(stop) + '/memo',
      { method: 'PUT', body },
    );
    if (receipt.planId !== key || receipt.opId !== body.opId || !Number.isSafeInteger(receipt.planRevision))
      throw Error();
  },
  async list(key) {
    const { items } = await data<{ items: Lease[] }>(plan(key) + '/leases');
    if (!items.every((l) => id(l.holderId) && id(l.stopId))) throw Error();
    return items;
  },
  async changes(key, after) {
    const page = await data<{ items: Change[]; hasMore: boolean }>(plan(key) + '/changes', {
      params: { after, limit: 30 },
    });
    if (
      !page.items.every(
        (c, i) =>
          c.revision === after + i + 1 &&
          Number.isFinite(Date.parse(c.createdAt)) &&
          Array.isArray(c.changedDayIds),
      )
    )
      throw Error();
    return page;
  },
  async invite(key) {
    const { invite: raw } = await request<InviteResponse>(room(key) + '/invites', { method: 'POST' });
    const invite = { ...raw, id: id(raw.inviteId ?? raw.id ?? '') };
    if (!validToken(invite.token) || !(Date.parse(invite.expiresAt) > Date.now())) throw Error();
    remember(key, [invite, ...issued(key)]);
    return invite;
  },
  async revoke(key, invite) {
    await request(room(key) + '/invites/' + id(invite), { method: 'DELETE' });
    remember(
      key,
      issued(key).filter((item) => item.id !== invite),
    );
  },
  async join(token) {
    if (!validToken(token)) throw Error();
    const result = await request<JoinRoomResponse>('/map-rooms/joins', { method: 'POST', body: { token } });
    if (result.room.status !== 'ACTIVE') throw Error();
    const trip = await data<{ roomId: string; planId: string }>(room(result.room.id) + '/trip-plans');
    if (trip.roomId !== result.room.id) throw Error();
    return { planId: id(trip.planId), alreadyMember: result.alreadyMember === true };
  },
  async reserve(key, { stopId, sessionId, leaseId }, renew) {
    const result = await data<Lease>(lease(key, stopId), {
      method: renew ? 'PUT' : 'POST',
      body: { sessionId: id(sessionId), leaseId: id(leaseId) },
    });
    if (result.stopId !== stopId || !id(result.holderId) || !Number.isFinite(Date.parse(result.expiresAt)))
      throw Error();
  },
  async release(key, { stopId, sessionId, leaseId }) {
    await request(lease(key, stopId), {
      method: 'DELETE',
      headers: { 'X-Plan-Session': id(sessionId), 'X-Plan-Lease': id(leaseId) },
    });
  },
};
