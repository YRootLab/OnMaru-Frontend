import { peerUpdates, type CursorChannel, type PeerCursor } from '../application/cursors';

// The map may mount before PLAN_READY. Keep its listeners across reconnects only.
export function createCursorChannel() {
  const listeners = new Set<(change: PeerCursor | null) => void>();
  let current: WebSocket | undefined;
  let self = '';
  const offline = new Set<string>();
  const notify = (change: PeerCursor | null) => listeners.forEach(fn => fn(change));
  const channel: CursorChannel = {
    listen(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    send(point) {
      if (!current || current.readyState !== 1 || current.bufferedAmount > 65536) return;
      current.send(JSON.stringify({ v: 1, type: 'CURSOR', payload: point ?? { lat: null, lng: null } }));
    },
  };
  return {
    channel,
    attach(socket: WebSocket, memberId: string) {
      if (current !== socket) {
        offline.clear();
        notify(null);
      }
      current = socket;
      self = memberId;
    },
    receive(socket: WebSocket, rows: unknown) {
      if (socket === current) peerUpdates(rows, self).forEach((peer) => {
        if (!offline.has(peer.memberId)) notify(peer);
      });
    },
    presence(socket: WebSocket, memberId: string, online: boolean) {
      if (socket !== current || memberId === self) return;
      if (online) offline.delete(memberId);
      else {
        offline.add(memberId);
        notify({ memberId, displayName: '', position: null });
      }
    },
    detach(socket: WebSocket) {
      if (socket !== current) return;
      current = undefined;
      self = '';
      notify(null);
    },
  };
}
