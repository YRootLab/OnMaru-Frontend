import { toast } from 'sonner';
import { useMapStore } from '../hooks/useMapStore';
import { focusMapOnPlace } from '../presentation/mapPlaceFocus';
import type { Item } from '../types';

export function bindMarkerInteraction(
  el: HTMLElement,
  item: Item,
  overlay: { setZIndex: (index: number) => void },
  buildHoverCard: () => void,
) {
  const controller = new AbortController();
  const { signal } = controller;
  const open = () => {
    const store = useMapStore.getState();
    store.setSelectedId(item.id);
    store.setDetailId(item.id);
    if (store.map) {
      focusMapOnPlace(store.map, item.lat, item.lng, store.panelOpen);
    }
    store.setSheetSnap('full');
    if (!store.isWarmthWriteOpen) {
      toast('이 장소에서의 기억, 온기로 남겨보세요 🔥', { duration: 2500 });
    }
  };

  el.addEventListener('click', () => {
    if (
      window.matchMedia?.('(hover: none)').matches
      && useMapStore.getState().hoveredId !== item.id
    ) {
      buildHoverCard();
      useMapStore.getState().setHoveredId(item.id);
      return;
    }
    open();
  }, { signal });
  el.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      open();
    }
  }, { signal });

  const handleMouseEnter = () => {
    if (window.matchMedia?.('(hover: none)').matches) return;
    buildHoverCard();
    overlay.setZIndex(100);
    const store = useMapStore.getState();
    if (store.hoveredId !== item.id) store.setHoveredId(item.id);
  };
  const handleMouseLeave = () => {
    const store = useMapStore.getState();
    const isDetail = item.id === store.detailId;
    const isSelected = item.id === store.selectedId;
    overlay.setZIndex(isDetail ? 35 : isSelected ? 30 : 1);
    if (store.hoveredId === item.id) {
      store.setHoveredId(null);
    }
  };

  el.addEventListener('mouseenter', handleMouseEnter, { signal });
  el.addEventListener('mouseleave', handleMouseLeave, { signal });
  el.addEventListener('focus', handleMouseEnter, { signal });
  el.addEventListener('blur', handleMouseLeave, { signal });
  return () => controller.abort();
}
