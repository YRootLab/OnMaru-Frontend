import type { Item, KakaoMap } from '../types';

const OVERLAY_BUDGET_DESKTOP = 120;
const OVERLAY_BUDGET_MOBILE = 80;
const OVERLAY_HARD_CAP = 200;
const CULL_OVERSCAN = 0.30;

export function cullToViewport(items: Item[], map: KakaoMap): Item[] {
  const bounds = map.getBounds?.();
  if (!bounds) return items;
  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();
  const dLat = (ne.getLat() - sw.getLat()) * CULL_OVERSCAN;
  const dLng = (ne.getLng() - sw.getLng()) * CULL_OVERSCAN;
  const minLat = sw.getLat() - dLat;
  const maxLat = ne.getLat() + dLat;
  const minLng = sw.getLng() - dLng;
  const maxLng = ne.getLng() + dLng;
  return items.filter(
    (item) => item.lat >= minLat && item.lat <= maxLat && item.lng >= minLng && item.lng <= maxLng,
  );
}

export function applyBudget(items: Item[], map: KakaoMap): Item[] {
  const isMobile = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 1023px)').matches;
  const cap = Math.min(isMobile ? OVERLAY_BUDGET_MOBILE : OVERLAY_BUDGET_DESKTOP, OVERLAY_HARD_CAP);
  if (items.length <= cap) return items;
  const center = map.getCenter?.();
  if (!center) return items.slice(0, cap);
  const cLat = center.getLat();
  const cLng = center.getLng();
  return items
    .map((item) => ({ item, d: (item.lat - cLat) ** 2 + (item.lng - cLng) ** 2 }))
    .sort((a, b) => a.d - b.d)
    .slice(0, cap)
    .map(({ item }) => item);
}
