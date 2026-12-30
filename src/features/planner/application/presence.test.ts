import { expect, it, vi } from 'vitest';
import { trackMembers } from './presence';
import type { RoomMember } from './planner';

const me: RoomMember = { memberId: 'me', displayName: 'Name', role: 'OWNER', online: false };
const peer: RoomMember = { memberId: 'guest', displayName: 'Guest', role: 'MEMBER', online: true };

it('overlays in-flight presence events, refreshes unknown members and drops stale disconnect data', async () => {
  const roomMembers = vi.fn().mockResolvedValue([me, peer]);
  const publish = vi.fn();
  const controller = new AbortController();
  const tracker = trackMembers({ roomMembers }, 'room', controller.signal, publish);
  tracker.welcome(me.memberId);
  tracker.presence(peer.memberId, false);
  await Promise.resolve();
  expect(publish).toHaveBeenLastCalledWith({
    roomId: 'room', self: 'me', members: [{ ...me, online: true }, { ...peer, online: false }],
  });
  expect(roomMembers).toHaveBeenCalledTimes(1);
  tracker.presence('new-member', true);
  expect(roomMembers).toHaveBeenCalledTimes(2);
  tracker.disconnect();
  await Promise.resolve();
  expect(publish).toHaveBeenLastCalledWith(undefined);
  tracker.welcome(me.memberId);
  controller.abort();
  await Promise.resolve();
  expect(publish).toHaveBeenLastCalledWith(undefined);
});

it('updates known peers immediately and never treats owner role as self', async () => {
  const roomMembers = vi.fn().mockResolvedValue([me, peer]);
  const publish = vi.fn();
  const tracker = trackMembers({ roomMembers }, 'room', new AbortController().signal, publish);
  tracker.welcome(peer.memberId);
  await Promise.resolve();
  tracker.presence(me.memberId, true);
  expect(publish).toHaveBeenLastCalledWith({
    roomId: 'room', self: 'guest', members: [{ ...me, online: true }, peer],
  });
  expect(roomMembers).toHaveBeenCalledTimes(1);
});
