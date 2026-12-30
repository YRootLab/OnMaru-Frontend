import { useEffect } from 'react';
import type { KakaoMap } from '../types';
import { useMapStore } from '@/features/map/hooks/useMapStore';

export function useMapViewportInteractions(map: KakaoMap | null) {
  const isSearchDirty = useMapStore((s) => s.isSearchDirty);
  const panelOpen = useMapStore((s) => s.panelOpen);
  const detailId = useMapStore((s) => s.detailId);
  const sheetSnap = useMapStore((s) => s.sheetSnap);

  useEffect(() => {
    if (!map) return;
    const id = setTimeout(() => map.relayout(), 320);
    return () => clearTimeout(id);
  }, [map, panelOpen]);

  // ── Mobile map padding: pan marker into visible area above BottomSheet ──────
  useEffect(() => {
    if (!map || !detailId || !window.kakao?.maps) return;
    if (typeof window === 'undefined' || window.innerWidth >= 1024) return;

    const { items, listItems } = useMapStore.getState();
    let lat: number | null = null;
    let lng: number | null = null;
    const item = items.find((i) => i.id === detailId);
    if (item) { lat = item.lat; lng = item.lng; }
    else {
      const infoItem = listItems.find((i) => i.placeId === detailId);
      if (infoItem) { lat = infoItem.coordinates.lat; lng = infoItem.coordinates.lng; }
    }
    if (lat === null || lng === null) return;

    const vh = window.innerHeight;
    const sheetH =
      sheetSnap === 'full' ? vh * 0.86
      : sheetSnap === 'half' ? vh * 0.46
      : 110; // peek ≈ 58px tabbar + 12px + 40px

    // Shift target center down by half sheet height → marker appears in center of visible area
    const markerLatLng = new window.kakao.maps.LatLng(lat, lng);
    const proj = map.getProjection();
    const markerPt = proj.pointFromCoords(markerLatLng);
    const targetPt = new window.kakao.maps.Point(markerPt.x, markerPt.y + sheetH / 2);
    const targetLatLng = proj.coordsFromPoint(targetPt);
    map.panTo(targetLatLng);
  }, [detailId, sheetSnap, map]);

  useEffect(() => {
    if (!map || !window.kakao?.maps) return;
    const clearPlaceFocus = () => {
      const store = useMapStore.getState();
      store.setSelectedId(null);
      store.setHoveredId(null);
      store.setDetailId(null);
    };
    const events = window.kakao.maps.event;
    events.addListener(map, 'click', clearPlaceFocus);
    return () => {
      events.removeListener(map, 'click', clearPlaceFocus);
    };
  }, [map]);

  const zoom = (delta: number) => {
    const currentMap = useMapStore.getState().map;
    if (currentMap) currentMap.setLevel(currentMap.getLevel() + delta, { animate: true });
  };
  return { zoom, isSearchDirty };
}
