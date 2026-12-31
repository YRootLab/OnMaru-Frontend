'use client';

/**
 * BE viewport API 응답(CLUSTER / DISTRICT / REGION)을 Kakao CustomOverlay로 렌더링.
 * PLACE 타입은 PlaceMarkers가 담당.
 */

import { useExploreCopy } from '@/i18n/useExploreCopy';
import { useEffect, useRef } from 'react';
import { mapIconSvg } from '../utils/mapIconSvg';
import { toast } from 'sonner';
import { palette } from '@/design-system/tokens';
import { useMapStore } from '../hooks/useMapStore';
import type { ViewportItem } from '../types';
import { useDelayedLoadingVisibility } from '../presentation/useDelayedLoadingVisibility';
import {
  fadeInEl,
  retireOverlays,
  cancelActiveAnimations,
  type ZoomDir,
} from '../presentation/overlayTransitionCoordinator';

const MAX_OVERLAYS = 120;

function countBadgeLabel(count: number): string {
  if (count >= 1000) return '999+';
  return String(count);
}

function getClusterColor(category: string | null): string {
  switch (category) {
    case 'hanok':
      return palette.juhong[500];
    case 'stay':
      return palette.jangmi[600];
    case 'food':
      return palette.cheongrok[700];
    case 'cafe':
      return palette.cheongrok[600];
    case 'market':
      return palette.cheongrok[800];
    case 'spot':
      return palette.kobalt[600];
    case 'culture':
      return palette.kobalt[700];
    case 'experience':
      return palette.jaha[500];
    case 'festival':
      return palette.jaha[600];
    default:
      return palette.juhong[500];
  }
}

const themes = [
  ['hanok', '한옥', 'hanok', ['HANOK', 'HANOK_VILLAGE']],
  ['stay', '숙소', 'home', ['HANOK_STAY', 'HANOK_HOTEL', 'STAY']],
  ['cafe', '카페', 'coffee', ['HANOK_CAFE', 'TEA_HOUSE', 'COFFEE_SHOP', 'CAFE']],
  ['food', '맛집', 'utensils', ['TRADITIONAL_FOOD', 'KOREAN_RESTAURANT', 'RESTAURANT', 'FOOD']],
  ['market', '시장', 'shoppingBag', ['TRADITIONAL_MARKET', 'LOCAL_MARKET', 'MARKET']],
  ['spot', '명소', 'landmark', ['GOTAEK', 'HISTORIC_SITE', 'SPOT']],
  ['culture', '문화유산', 'bookOpen', ['CULTURE', 'CULTURE_ART', 'CULTURAL_HERITAGE']],
  ['experience', '체험', 'sparkles', ['HANOK_EXPERIENCE', 'LOCAL_SCENE', 'EXPERIENCE']],
  ['festival', '축제', 'calendar', ['FESTIVAL', 'EVENT']],
] as const;

function clusterThemes(counts: ViewportItem['categoryCounts'], fallback?: string | null) {
  const ranked = themes.map(([key, label, icon, codes]) => ({
    key, label, icon,
    total: codes.reduce((sum, code) => sum + (counts?.[code] ?? 0), 0),
  }));
  const top = ranked.filter(t => t.total > 0).sort((a,b) => b.total - a.total).slice(0, 3);
  return top.length ? top : ranked.filter(t => t.key === fallback);
}

function buildAggregateEl(item: ViewportItem, onZoom: () => void, category?: string | null): HTMLElement {
  const accent = getClusterColor(category ?? 'hanok');
  const count = item.count ?? 0;
  const named = item.name && item.name !== '주변 장소';
  const size = 28 + Math.min(6, Math.floor(Math.log2(Math.max(count, 1))));
  const icons = item.type === 'CLUSTER' ? clusterThemes(item.categoryCounts, category) : [];
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'om-region-overlay';
  el.setAttribute('aria-label', `${item.name || '주변 장소'} ${count}곳. ${icons.map(t => t.label).join(", ")} 클릭하면 해당 지역으로 이동`);
  // The visible stack is smaller than the touch target.
  el.style.cssText = `
    --aggregate-badge-size:${size}px;
    display:grid;place-items:center;min-width:44px;height:44px;
    cursor:pointer;background:transparent;border:none;padding:0;border-radius: var(--radius-md);
  `;
  const face = document.createElement('span');
  face.style.cssText = `
    display:inline-flex;align-items:center;justify-content:center;gap:6px;
    min-width:var(--aggregate-badge-size);height:var(--aggregate-badge-size);
    padding:0 9px 0 ${icons.length ? 3 : 9}px;box-sizing:border-box;border-radius: var(--radius-full);
    background:#fff;color:#202630;border:1px solid #20263026;
    line-height:1;font-family:inherit;font-weight:700;font-size:14px;
    font-variant-numeric:tabular-nums;white-space:nowrap;
    box-shadow: var(--shadow-md);
  `;
  if (icons.length) {
    const stack = document.createElement('span');
    stack.style.display = 'flex';
    stack.setAttribute('aria-hidden', 'true');
    icons.forEach(({ key, icon }, index) => {
      const disc = document.createElement('span');
      const color = getClusterColor(key);
      disc.dataset.themeIcon = key;
      disc.style.cssText = `display:grid;place-items:center;width:23px;height:23px;
        border-radius:50%;box-shadow: var(--shadow-sm);z-index:${3-index};
        margin-left:${index ? -6 : 0}px;background:color-mix(in srgb, ${color} 13%, white);
        color:color-mix(in srgb, ${color} 76%, #141820);`;
      disc.innerHTML = mapIconSvg(icon, 14);
      stack.appendChild(disc);
    });
    face.appendChild(stack);
  }
  if (named) {
    const name = document.createElement('span');
    name.style.cssText = 'max-width:96px;overflow:hidden;text-overflow:ellipsis;font-weight:500;font-size:13px;';
    name.textContent = item.name;
    face.appendChild(name);
  }
  const number = document.createElement('span');
  number.textContent = countBadgeLabel(count);
  if (named) number.style.color = `color-mix(in srgb, ${accent} 68%, #121821)`;
  face.appendChild(number);
  el.appendChild(face);
  el.addEventListener('mouseenter', () => { el.style.filter = 'brightness(.94)'; });
  el.addEventListener('mouseleave', () => { el.style.filter = ''; });
  el.onclick = onZoom;

  return el;
}

type OverlayRef = { overlay: any; el: HTMLElement; map: any; signature: string };

export default function ViewportOverlays() {
  const copy = useExploreCopy();
  const map = useMapStore((s) => s.map);
  const mode = useMapStore((s) => s.mode);
  const viewportItems = useMapStore((s) => s.viewportItems);
  const viewportRenderMode = useMapStore((s) => s.viewportRenderMode);
  const infoCategory = useMapStore((s) => s.infoCategory);
  const committedLevel = useMapStore((s) => s.committedViewport.level);
  const isViewportLoading = useMapStore((s) => s.isViewportLoading);
  const viewportError = useMapStore((s) => s.viewportError);
  const retryInfoViewport = useMapStore((s) => s.retryInfoViewport);
  const showLoadingNotice = useDelayedLoadingVisibility(isViewportLoading, 2_000);

  const overlaysRef = useRef<Map<string, OverlayRef>>(new Map());
  const prevRenderModeRef = useRef<string | null>(null);
  const prevLevelRef = useRef<number | null>(null);
  const activeAnimsRef = useRef<Animation[]>([]);
  const zoomHintShownRef = useRef(false);

  useEffect(() => {
    // Phase 3: detect mode boundary and zoom direction
    const prevRenderMode = prevRenderModeRef.current;
    const modeChanged = prevRenderMode !== null && prevRenderMode !== viewportRenderMode;
    const prevLevel = prevLevelRef.current;
    const zoomDir: ZoomDir =
      prevLevel === null ? 'none'
      : committedLevel < prevLevel ? 'in'
      : committedLevel > prevLevel ? 'out'
      : 'none';
    prevRenderModeRef.current = viewportRenderMode ?? prevRenderMode;
    prevLevelRef.current = committedLevel;

    // 1회성 줌 가이드: PLACE에서 광역 모드로 전환 시
    if (
      !zoomHintShownRef.current &&
      modeChanged &&
      prevRenderMode === 'PLACE' &&
      (viewportRenderMode === 'DISTRICT' || viewportRenderMode === 'REGION')
    ) {
      zoomHintShownRef.current = true;
      toast('지도를 더 확대하면 개별 장소를 볼 수 있어요 🔍', { duration: 3000 });
    }

    if (!map || mode !== 'info' || !window.kakao?.maps || !viewportRenderMode || viewportRenderMode === 'PLACE' || viewportItems.length === 0) {
      if (modeChanged && overlaysRef.current.size > 0) {
        // Lower z-index before fade so retiring aggregates don't float above incoming PLACE markers
        overlaysRef.current.forEach((r) => { try { r.overlay.setZIndex?.(0); } catch { /* noop */ } });
        retireOverlays(Array.from(overlaysRef.current.values()));
      } else {
        overlaysRef.current.forEach((record) => record.overlay.setMap(null));
      }
      overlaysRef.current.clear();
      return;
    }

    if (modeChanged) {
      cancelActiveAnimations(activeAnimsRef.current);
      if (overlaysRef.current.size > 0) {
        overlaysRef.current.forEach((r) => { try { r.overlay.setZIndex?.(0); } catch { /* noop */ } });
        const outAnims = retireOverlays(Array.from(overlaysRef.current.values()));
        activeAnimsRef.current.push(...outAnims);
        overlaysRef.current.clear();
      }
    }

    const displayed = viewportItems
      .filter((item) => item.type !== 'PLACE')
      .slice(0, MAX_OVERLAYS);

    const seenKeys = new Map<string, number>();
    const keyed = displayed.map((item) => {
      const cellSize = viewportRenderMode === 'CLUSTER' ? 0.1 : 0.5;
      const spatialKey = `${Math.floor(item.center.lng / cellSize)}:${Math.floor(item.center.lat / cellSize)}`;
      const base = `${viewportRenderMode}:${item.type}:${item.placeId ?? item.clusterId ?? item.regionCode ?? `${item.name}:${spatialKey}`}`;
      const occurrence = seenKeys.get(base) ?? 0;
      seenKeys.set(base, occurrence + 1);
      return { item, key: `${base}:${occurrence}` };
    });
    const targetKeys = new Set(keyed.map(({ key }) => key));
    overlaysRef.current.forEach((record, key) => {
      if (record.map !== map || !targetKeys.has(key)) {
        record.overlay.setMap(null);
        overlaysRef.current.delete(key);
      }
    });

    keyed.forEach(({ item, key }) => {
      const { lat, lng } = item.center;
      const signature = `${viewportRenderMode}|${item.name}|${item.count}|${JSON.stringify(item.categoryCounts)}|${lat}|${lng}|${infoCategory}|${item.targetZoomLevel}|${JSON.stringify(item.bounds)}`;
      const existing = overlaysRef.current.get(key);
      if (existing?.signature === signature) return;

      const zoom = () => {
        if (!window.kakao?.maps) return;
        if (item.type !== 'CLUSTER' && item.bounds && item.targetZoomLevel != null) {
          const bounds = new window.kakao.maps.LatLngBounds(
            new window.kakao.maps.LatLng(item.bounds.south, item.bounds.west),
            new window.kakao.maps.LatLng(item.bounds.north, item.bounds.east),
          );
          map.setBounds(bounds);
        } else {
          const current = map.getLevel();
          const target = Math.max(1, Math.min(current - 1, item.targetZoomLevel ?? current - 2));
          const point = new window.kakao.maps.LatLng(lat, lng);
          const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
          if (target === current) {
            map.setCenter(point);
            return;
          }

          // Solve for the fixed zoom anchor so the cluster lands in the uncovered map.
          // A separate panTo would interrupt Kakao's zoom animation.
          const projection = map.getProjection();
          const pin = projection.containerPointFromCoords(point);
          const center = projection.containerPointFromCoords(map.getCenter());
          const { panelOpen, sheetSnap } = useMapStore.getState();
          const desktop = window.innerWidth >= 1024;
          const x = desktop && panelOpen ? (window.innerWidth >= 1440 ? 248 : 227) : 0;
          const y = !desktop && sheetSnap === 'half' ? -window.innerHeight * 0.2 : 0;
          const scale = 2 ** (current - target);
          const anchor = projection.coordsFromContainerPoint(new window.kakao.maps.Point(
            pin.x + (pin.x - center.x - x) / (scale - 1),
            pin.y + (pin.y - center.y - y) / (scale - 1),
          ));
          map.setLevel(target, { anchor, animate: reduced ? false : { duration: 350 } });
        }

        if (item.regionCode) {
          const store = useMapStore.getState();
          store.captureInfoHomeSnapshot();
          store.setCategory(null);
          store.setInfoRegionCode(item.regionCode, item.name ?? null);
        }
      };

      if (existing) {
        const updated = buildAggregateEl(item, zoom, infoCategory);
        existing.el.replaceChildren(...Array.from(updated.childNodes));
        existing.el.style.cssText = updated.style.cssText;
        existing.el.setAttribute('aria-label', updated.getAttribute('aria-label') ?? '');
        existing.el.onclick = zoom;
        existing.signature = signature;
        return;
      }
      const el = buildAggregateEl(item, zoom, infoCategory);
      if (modeChanged) {
        const inAnim = fadeInEl(el, zoomDir);
        if (inAnim) activeAnimsRef.current.push(inAnim);
      }

      const overlay = new window.kakao.maps.CustomOverlay({
        position: new window.kakao.maps.LatLng(lat, lng),
        content: el,
        yAnchor: 0.5,
        zIndex: 10,
      });
      overlay.setMap(map);
      overlaysRef.current.set(key, { overlay, el, map, signature });
    });
  }, [map, mode, viewportItems, viewportRenderMode, infoCategory, committedLevel]);

  useEffect(() => () => {
    cancelActiveAnimations(activeAnimsRef.current);
    overlaysRef.current.forEach((record) => record.overlay.setMap(null));
    overlaysRef.current.clear();
  }, []);

  if (!viewportError && mode === 'info' && showLoadingNotice) {
    return (
      <div
        role="status"
        aria-live="polite"
        style={{
          position: 'absolute',
          top: 86,
          left: '50%',
          zIndex: 30,
          padding: '7px 12px',
          borderRadius: 999,
          background: 'rgba(248, 248, 247, 0.94)',
          color: '#4e5968',
          fontSize: 12,
          boxShadow: '0 4px 14px rgba(25, 31, 40, 0.12)',
          transform: 'translateX(-50%)',
          pointerEvents: 'none',
        }}
      >
        {(copy('UpdatingPlaces'))}
      </div>
    );
  }

  if (!viewportError) return null;

  return (
    <div
      role="status"
      style={{
        position: 'absolute',
        top: 86,
        left: '50%',
        zIndex: 30,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        maxWidth: 'calc(100% - 32px)',
        padding: '9px 12px',
        border: '1px solid #d9d9d7',
        borderRadius: 12,
        background: 'rgba(248, 248, 247, 0.96)',
        color: '#4e5968',
        fontSize: 12,
        boxShadow: '0 4px 14px rgba(25, 31, 40, 0.12)',
        transform: 'translateX(-50%)',
      }}
    >
      <span>{viewportError}</span>
      <button
        type="button"
        aria-label="지도 다시 시도"
        onClick={retryInfoViewport}
        style={{
          flexShrink: 0,
          padding: '4px 9px',
          border: 0,
          borderRadius: 999,
          background: '#e5e5e3',
          color: '#333d4b',
          font: 'inherit',
          fontWeight: 500,
          cursor: 'pointer',
        }}
      >
        {(copy('Retry'))}
      </button>
    </div>
  );
}
