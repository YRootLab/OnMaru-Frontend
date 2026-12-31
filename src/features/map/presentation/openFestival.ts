import { useMapStore } from '../hooks/useMapStore';
import type { Item } from '../types';
import { focusMapOnPlace } from './mapPlaceFocus';

/** 축제는 지도 목록에 없어, 상세가 이름과 분류를 읽을 수 있게 저장소에 먼저 넣는다. */
export function openFestival(item: Item) {
  const store = useMapStore.getState();
  if (!store.items.some(({ id }) => id === item.id)) store.setItems([item, ...store.items]);
  store.setSelectedId(item.id);
  store.setDetailId(item.id);
  store.setSheetSnap('full');
  if (store.map && window.kakao?.maps) focusMapOnPlace(store.map, item.lat, item.lng, store.panelOpen);
}
