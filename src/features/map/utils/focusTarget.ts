export type HorizontalRange = { left: number; right: number };

/** 지도 위에 떠 있는 패널(리스트·상세)이 가리는 오른쪽 끝 픽셀. 없으면 0. */
export const OCCLUDER_ATTRIBUTE = 'data-map-occluder';

export function readOccluderRight(doc: Document = document): number {
  const el = doc.querySelector<HTMLElement>(`[${OCCLUDER_ATTRIBUTE}]`);
  if (!el) return 0;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 ? rect.right : 0;
}

/**
 * 패널에 가려지지 않은 영역의 중심으로 목표점을 옮기기 위해 필요한 가로 이동량(px).
 * 양수면 목표점이 오른쪽으로 이동해야 한다.
 */
export function visibleCenterDeltaPx(map: HorizontalRange, occluderRight: number): number {
  if (occluderRight <= map.left) return 0;
  const freeLeft = Math.min(occluderRight, map.right);
  const mapCenter = (map.left + map.right) / 2;
  const freeCenter = (freeLeft + map.right) / 2;
  return Math.round(freeCenter - mapCenter);
}

/**
 * 딥링크로 들어온 목표 장소를 가려지지 않은 지도 영역의 중심에 맞춘다.
 * 호출 시점에 패널이 이미 렌더되어 있어야 한다(requestAnimationFrame 뒤에 호출).
 */
export function focusMapTarget(map: any, target: { lat: number; lng: number }): void {
  map.setCenter(new window.kakao.maps.LatLng(target.lat, target.lng));
  const node: HTMLElement | undefined = map.getNode?.();
  if (!node || typeof map.panBy !== 'function') return;
  const delta = visibleCenterDeltaPx(node.getBoundingClientRect(), readOccluderRight());
  if (delta !== 0) map.panBy(-delta, 0);
}
