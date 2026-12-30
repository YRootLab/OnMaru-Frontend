import type { Planner, RoomMember } from './planner';

export type Roster = { roomId: string; self?: string; members: RoomMember[] };

// WELCOME identifies the current user but doesn't say which of the other members are online.
// Apply socket changes observed during a GET over the older room snapshot.
export function trackMembers(
  api: Pick<Planner, 'roomMembers'>,
  roomId: string,
  signal: AbortSignal,
  publish: (roster?: Roster) => void,
) {
  let self: string | undefined;
  let members: RoomMember[] = [];
  let pending: Map<string, boolean> | undefined;
  let reload = false;
  let epoch = 0;
  const emit = () => publish({ roomId, self, members });
  async function refresh() {
    if (!self || !api.roomMembers || signal.aborted) return;
    if (pending) {
      reload = true;
      return;
    }
    const changes = new Map<string, boolean>();
    pending = changes;
    const version = epoch;
    try {
      const snapshot = await api.roomMembers(roomId, signal);
      if (signal.aborted || version !== epoch) return;
      members = snapshot.map((m) => ({
        ...m,
        online: changes.get(m.memberId) ?? (m.memberId === self || m.online),
      }));
      if ([...changes.keys()].some((id) => !members.some((m) => m.memberId === id))) reload = true;
      emit();
    } catch {
      if (signal.aborted || version !== epoch) return;
      members = [];
      publish(undefined);
    } finally {
      pending = undefined;
      if (reload && !signal.aborted) {
        reload = false;
        void refresh();
      }
    }
  }
  return {
    refresh,
    welcome(id: string) {
      if (self === id || signal.aborted) return;
      self = id;
      epoch++;
      void refresh();
    },
    presence(id: string, online: boolean) {
      const member = members.find((m) => m.memberId === id);
      if (!member) {
        if (!pending) void refresh();
      } else if (member.online !== online) {
        members = members.map((m) => m === member ? { ...m, online } : m);
        emit();
      }
      pending?.set(id, online);
    },
    disconnect() {
      epoch++;
      reload = false;
      self = undefined;
      members = [];
      publish(undefined);
    },
  };
}
