import { escapeHtml, safeImageUrl } from '@/features/map/utils/formatters';
import { calculateTravelEstimate, formatTravelEstimate, type TravelEstimateLabels } from '@/features/map/utils/geo';
import { isHanok } from '@/features/map/utils/isHanok';
import { localizeKoreanPlaceName } from '@/shared/utils/romanizeKorean';
import type { Item, KakaoMap, LatLng } from '../types';
import { CATEGORY_STYLES, renderCategoryIconSvg } from './markerCategory';
import { bindMarkerInteraction } from './markerInteraction';

export type OverlayRecord = { unbind: () => void; overlay: any; el: HTMLElement; map: KakaoMap; markerKey: string };

function wrapForEntrance(el: HTMLElement, transformOrigin: string): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.style.display = 'inline-block';
  wrapper.style.transformOrigin = transformOrigin;
  wrapper.appendChild(el);
  return wrapper;
}

function markerLabel(item: Item) {
  const placeIsHanok = item.isTraditional || isHanok(item);

  return item.cuisineLabel ?? (item.category === 'stay'
    ? (placeIsHanok ? '한옥 숙소' : '주변 숙소')
    : item.category === 'cafe'
      ? (placeIsHanok ? '한옥 카페' : '카페')
      : item.category === 'food'
        ? (placeIsHanok ? '전통 맛집' : '음식점')
        : item.category === 'spot'
          ? '고택'
          : item.category === 'culture'
            ? '문화유산'
            : item.category === 'experience'
              ? '전통 체험'
              : item.category === 'festival'
                ? '축제'
                : '전통 시장');
}

interface MarkerOptions {
  item: Item;
  map: KakaoMap;
  compact: boolean;
  hasAudio: boolean;
  isVisited: boolean;
  selectedId: string | null;
  detailId: string | null;
  hoveredId: string | null;
  userLocation: LatLng | null;
  searchCenter: LatLng;
  locale?: string;
  travelLabels?: TravelEstimateLabels;
}

export function reconcileMarker(records: Map<string, OverlayRecord>, options: MarkerOptions) {
  const { item, map, compact, hasAudio, isVisited, userLocation, searchCenter, locale, travelLabels } = options;
  const catLabel = markerLabel(item);
  const displayName = localizeKoreanPlaceName(item.name, locale);
  const estimate = calculateTravelEstimate(
    { lat: item.lat, lng: item.lng },
    userLocation,
    searchCenter,
  );
  const formatted = travelLabels
    ? formatTravelEstimate(estimate, travelLabels)
    : { travelTimeStr: estimate.travelTimeStr, fullLabel: estimate.fullLabel };
  const metaText = formatted.fullLabel;
  const distInfo = formatted.travelTimeStr
    ? `${estimate.distanceStr} · ${formatted.travelTimeStr}`
    : estimate.distanceStr;
  const markerKey = `${locale ?? 'ko'}|${hasAudio}|${isVisited}|${item.category}|${item.name}|${item.lat}|${item.lng}|${item.image}|${item.isTraditional}`;
  const existing = records.get(item.id);
  if (existing?.markerKey === markerKey) {
    existing.el.dataset.compact = String(compact);
    existing.el.setAttribute('aria-label', `${displayName}, ${catLabel}${metaText ? `, ${metaText}` : ''}. 상세 정보 열기`);
    const hoverDist = existing.el.querySelector('.om-pin-hover-dist');
    if (hoverDist) hoverDist.textContent = distInfo;
    const pinDist = existing.el.querySelector('.om-pin-dist');
    if (pinDist) pinDist.textContent = distInfo;
    return;
  }
  if (existing) {
    existing.unbind();
    existing.overlay.setMap(null);
    records.delete(item.id);
  }

  const { el, buildHoverCard } = createMarkerContent(options, displayName, catLabel, metaText, distInfo);
  const { hoveredId, selectedId, detailId } = options;
  const wrapper = wrapForEntrance(el, 'center bottom');
  const initZIndex = item.id === hoveredId ? 100 : item.id === detailId ? 35 : item.id === selectedId ? 30 : 1;
  const overlay = new window.kakao.maps.CustomOverlay({
    position: new window.kakao.maps.LatLng(item.lat, item.lng),
    content: wrapper,
    yAnchor: 1.0,
    zIndex: initZIndex,
  });
  const unbind = bindMarkerInteraction(el, item, overlay, buildHoverCard);
  overlay.setMap(map);
  records.set(item.id, { overlay, el, map, markerKey, unbind });
  return wrapper;
}

function createMarkerContent(options: MarkerOptions, displayName: string, catLabel: string, metaText: string, distInfo: string) {
  const { item, compact, hasAudio, isVisited, selectedId, detailId, hoveredId } = options;
  const catStyle = CATEGORY_STYLES[item.category] || CATEGORY_STYLES.spot;
  const el = document.createElement('div');

  const buildHoverCard = () => {
    if (el.querySelector('.om-pin-hover-card')) return;

    const card = document.createElement('div');
    card.className = 'om-pin-hover-card';
    card.innerHTML = `
          ${imgSrc ? `<img decoding="async" src="${imgSrc}" alt="" class="om-pin-hover-thumb" />` : ''}
          <h5 class="om-pin-hover-title">${escapeHtml(displayName)}</h5>
          <div class="om-pin-hover-meta">
            <span class="om-pin-hover-cat" style="color: ${catStyle.main}; font-weight: 700;">${escapeHtml(catLabel)}</span>
            ${distInfo ? `<span class="om-pin-hover-sep">·</span><span class="om-pin-hover-dist">${escapeHtml(distInfo)}</span>` : ''}
          </div>
        `;
    el.appendChild(card);
  };

  const imgSrc = safeImageUrl(item.image);

  el.className = 'om-pin';
  el.style.position = 'relative';
  el.innerHTML = `
        <span class="om-pin-icon-box" style="background: ${catStyle.lightBg}; border: 1px solid ${catStyle.lightBorder}; color: ${catStyle.main};">${renderCategoryIconSvg(item.category, 16)}</span>
        <span class="om-pin-name" title="${escapeHtml(displayName)}">${escapeHtml(displayName)}</span>
        ${distInfo ? `<span class="om-pin-dist">${escapeHtml(distInfo)}</span>` : ''}
      `;

  el.dataset.compact = String(compact);
  el.dataset.category = item.category;
  // Set initial selection state so the O(1) patch effect doesn't need to run on creation
  el.dataset.selected = String(item.id === selectedId || item.id === detailId);
  el.dataset.detail = String(item.id === detailId);
  el.dataset.hovered = String(item.id === hoveredId);

  el.setAttribute('role', 'button');
  el.setAttribute('tabindex', '0');
  el.setAttribute(
    'aria-label',
    `${displayName}, ${catLabel}${metaText ? `, ${metaText}` : ''}. 상세 정보 열기`,
  );

  if(hasAudio){
    const icon=document.createElement('span');
    icon.style.cssText='position:absolute;top:-9px;left:-8px;background:#155747;color:white;padding:3px;border-radius:50%;display:flex';
    icon.innerHTML='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 17v-5a9 9 0 0 1 18 0v5M3 14h5v7H5a2 2 0 0 1-2-2zM21 14h-5v7h3a2 2 0 0 0 2-2z"/></svg>';
    el.appendChild(icon);
    el.setAttribute('aria-label',displayName+' 오디오 해설 · 상세 정보 열기');
  }

  if (isVisited) {
    const badge = document.createElement('span');
    badge.className = 'om-pin-stamp-badge';
    badge.setAttribute('title', '수결첩에 기록된 한옥');
    badge.innerHTML = `<svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>`;
    el.appendChild(badge);
  }
  return { el, buildHoverCard };
}
