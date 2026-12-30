import { validPoint, type CursorChannel, type Position } from '@/features/planner/application/cursors';
import type { KakaoMap } from '@/features/map/types';

export function bindMapCursors(map: KakaoMap, canvas: HTMLElement, channel: CursorChannel, style: string) {
  const maps = window.kakao?.maps;
  if (!maps?.event || !maps.CustomOverlay) return;
  const peers = new Map<string, {
    label: HTMLElement;
    overlay: { setMap(value: null): void; setPosition(value: unknown): void };
  }>();
  function clear() {
    peers.forEach(({ overlay }) => overlay.setMap(null));
    peers.clear();
  }
  const off = channel.listen(change => {
    if (!change) return clear();
    const { memberId, displayName, position } = change;
    const peer = peers.get(memberId);
    if (!position) {
      peer?.overlay.setMap(null);
      peers.delete(memberId);
      return;
    }
    const point = new maps.LatLng(position.lat, position.lng);
    if (peer) {
      peer.overlay.setPosition(point);
      if (peer.label.textContent !== displayName) peer.label.textContent = displayName;
    } else if (peers.size < 20) {
      const label = document.createElement('span');
      label.className = style;
      label.textContent = displayName;
      const overlay = new maps.CustomOverlay({
        map, position: point, content: label, xAnchor: 0, yAnchor: 0, zIndex: 8,
      });
      peers.set(memberId, { overlay, label });
    }
  });

  let last: Position | null = null;
  let pending: Position | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let next = 0;
  function flush() {
    timer = undefined;
    if (pending?.lat === last?.lat && pending?.lng === last?.lng) return;
    last = pending;
    channel.send(last);
    next = performance.now() + 1000 / 15;
  }
  function move({ latLng }: { latLng: { getLat(): number; getLng(): number } }) {
    const point = validPoint(latLng.getLat(), latLng.getLng());
    if (!point || document.hidden) return;
    pending = point;
    if (timer !== undefined) return;
    const delay = next - performance.now();
    if (delay <= 0) flush();
    else timer = setTimeout(flush, Math.ceil(delay));
  }
  function leave() {
    clearTimeout(timer);
    pending = null;
    flush();
  }
  maps.event.addListener(map, 'mousemove', move);
  canvas.addEventListener('pointerleave', leave);
  document.addEventListener('visibilitychange', leave);
  return () => {
    leave();
    maps.event.removeListener(map, 'mousemove', move);
    canvas.removeEventListener('pointerleave', leave);
    document.removeEventListener('visibilitychange', leave);
    off();
    clear();
  };
}
