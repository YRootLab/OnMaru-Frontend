'use client';

import { useEffect, useRef } from 'react';
import { isOnmaruApiError } from '@/lib/api/errors';
import { useMapStore } from './useMapStore';
import { listInfoPlaces, loadMapViewport } from '@/features/map/services/infoMap.service';
import { mergePlaceViewportItems } from '../application/mergePlaceViewportItems';
import { resolveViewportRenderMode } from '@/features/map/domain/viewportRenderMode';
import type { KakaoMap, ViewportItem, ViewportItemBounds } from '@/features/map/types';

// ponytail: removed second debounce layer; idle settle in useKakaoMap (~150ms) is the single gate
const VIEWPORT_DEBOUNCE_MS = 0;
const LIST_AUTO_RETRY_LIMIT = 2;
const LIST_AUTO_RETRY_BASE_MS = 1_000;
const BBOX_EXPAND_RATIO = 0.25;
const BBOX_EDGE_THRESHOLD = 0.20;

function getBboxFromMap(map: KakaoMap): string {
  const bounds = map.getBounds?.();
  if (!bounds) return '';
  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();
  const minLng = sw.getLng();
  const minLat = sw.getLat();
  const maxLng = ne.getLng();
  const maxLat = ne.getLat();

  // Expand by 25% each direction for cache headroom
  const dLat = (maxLat - minLat) * BBOX_EXPAND_RATIO;
  const dLng = (maxLng - minLng) * BBOX_EXPAND_RATIO;
  const requestedMinLng = minLng - dLng;
  const requestedMaxLng = maxLng + dLng;
  if (requestedMaxLng <= 120 || requestedMinLng >= 132) return '';
  const expandedMinLat = Math.max(-90, minLat - dLat);
  const expandedMaxLat = Math.min(90, maxLat + dLat);
  const expandedMinLng = Math.max(120, requestedMinLng);
  const expandedMaxLng = Math.min(132, requestedMaxLng);

  return `${expandedMinLng.toFixed(5)},${expandedMinLat.toFixed(5)},${expandedMaxLng.toFixed(5)},${expandedMaxLat.toFixed(5)}`;
}

// Returns true when the current viewport is still well inside the servedBbox
function isInsideServedBbox(map: KakaoMap, servedBbox: ViewportItemBounds): boolean {
  const bounds = map.getBounds?.();
  if (!bounds || !servedBbox) return false;

  const { west: minLng, south: minLat, east: maxLng, north: maxLat } = servedBbox;

  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();

  const latRange = maxLat - minLat;
  const lngRange = maxLng - minLng;

  const withinLat =
    sw.getLat() >= minLat + latRange * BBOX_EDGE_THRESHOLD &&
    ne.getLat() <= maxLat - latRange * BBOX_EDGE_THRESHOLD;
  const withinLng =
    sw.getLng() >= minLng + lngRange * BBOX_EDGE_THRESHOLD &&
    ne.getLng() <= maxLng - lngRange * BBOX_EDGE_THRESHOLD;

  return withinLat && withinLng;
}

export function useInfoMapData(enabled = true) {
  const map = useMapStore((s) => s.map);
  const mode = useMapStore((s) => s.mode);
  const infoCategory = useMapStore((s) => s.infoCategory);
  const infoRegionCode = useMapStore((s) => s.infoRegionCode);
  const userLocation = useMapStore((s) => s.userLocation);
  const committedViewport = useMapStore((s) => s.committedViewport);
  const infoListReloadNonce = useMapStore((s) => s.infoListReloadNonce);
  const infoViewportReloadNonce = useMapStore((s) => s.infoViewportReloadNonce);

  // Track last issued viewport request key to dedupe cluster click + idle
  const lastViewportKeyRef = useRef<string>('');
  const lastViewportScopeRef = useRef<string>('');
  const lastSuccessfulViewportScopeRef = useRef<string>('');
  const listSnapshotRecoveryScopeRef = useRef<string>('');
  const initialListRequestRef = useRef(true);
  const viewportSnapshotRecoveryScopeRef = useRef<string>('');
  const lastViewportReloadNonceRef = useRef(infoViewportReloadNonce);
  const viewportControllerRef = useRef<AbortController | null>(null);
  const viewportTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const placeCacheRef = useRef<{ scope: string; items: ViewportItem[] }>({ scope: '', items: [] });
  // Generation counter: each new request gets a unique gen; stale responses
  // (from rapid zoom sequences that abort mid-flight) are blocked even if
  // AbortController races or signal check happens after .then() starts.
  const requestGenRef = useRef(0);
  // 딥링크 진입 직후 목록 서비스가 일시적으로 503을 내면 사용자가 새로고침하지 않아도 다시 시도한다.
  const listAutoRetryRef = useRef(0);

  // ── Places list ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!enabled || mode !== 'info') return;

    const ctrl = new AbortController();
    const store = useMapStore.getState();
    store.setIsListLoading(true);
    store.setListError(null);
    const timeoutMs = initialListRequestRef.current ? 15_000 : undefined;

    listInfoPlaces({
      category: infoCategory,
      regionCode: infoRegionCode,
      ...(userLocation ? { sort: 'DISTANCE', lat: userLocation.lat, lng: userLocation.lng } : {}),
      signal: ctrl.signal,
      timeoutMs,
    })
      .then((page) => {
        if (ctrl.signal.aborted) return;
        initialListRequestRef.current = false;
        listSnapshotRecoveryScopeRef.current = '';
        listAutoRetryRef.current = 0;
        const regionName = page.items[0]?.region?.name;
        if (infoRegionCode && regionName && !useMapStore.getState().infoRegionName) {
          store.setInfoRegionCode(infoRegionCode, regionName);
        }
        store.setListItems(page.items, page.totalCount, page.nextCursor, page.snapshot.id);
      })
      .catch((err: unknown) => {
        if (ctrl.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) return;
        if (isOnmaruApiError(err) && err.code === 'SNAPSHOT_EXPIRED') {
          const recoveryScope = `${infoCategory}__${infoRegionCode ?? ''}`;
          if (listSnapshotRecoveryScopeRef.current === recoveryScope) {
            store.setListError('목록 기준이 만료됐어요. 다시 시도해 주세요');
            return;
          }
          listSnapshotRecoveryScopeRef.current = recoveryScope;
          store.setListItems([], 0, null, null);
          store.retryInfoList();
          return;
        }
        if (isOnmaruApiError(err) && err.code === 'INVALID_REQUEST') {
          store.setListError('목록 요청 조건을 확인해 주세요');
          return;
        }
        if (isOnmaruApiError(err) && err.status === 503) {
          if (listAutoRetryRef.current < LIST_AUTO_RETRY_LIMIT) {
            listAutoRetryRef.current += 1;
            const attempt = listAutoRetryRef.current;
            // 로딩 상태를 유지한 채 잠시 뒤 자동 재요청한다(retryInfoList는 목록 effect를 다시 실행).
            setTimeout(() => useMapStore.getState().retryInfoList(), LIST_AUTO_RETRY_BASE_MS * attempt);
            return;
          }
          store.setListError('목록 서비스 연결이 원활하지 않아요. 다시 시도해 주세요');
          return;
        }
        store.setListError('장소 목록을 불러오지 못했어요');
      })
      .finally(() => {
        if (!ctrl.signal.aborted) {
          store.setIsListLoading(false);
        }
      });

    return () => ctrl.abort();
  }, [enabled, mode, infoCategory, infoRegionCode, userLocation?.lat, userLocation?.lng, infoListReloadNonce]);

  // ── Viewport ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!enabled || mode !== 'info' || !map) return;

    // Explicit viewport retry forces a fresh fetch even if bbox/bucket didn't change.
    if (lastViewportReloadNonceRef.current !== infoViewportReloadNonce) {
      lastViewportReloadNonceRef.current = infoViewportReloadNonce;
      lastViewportKeyRef.current = '';
      lastViewportScopeRef.current = '';
    }

    const store = useMapStore.getState();
    const bucket = resolveViewportRenderMode(committedViewport.level);
    const currentServedBbox = store.servedBbox;
    const currentSnapshotId = store.viewportSnapshotId;

    const cacheKey = `${currentSnapshotId}__${infoCategory}__${infoRegionCode ?? ''}__${bucket}__${committedViewport.level}`;
    const isSameBucket = cacheKey === lastViewportScopeRef.current;

    // Skip if viewport is still inside servedBbox with same bucket
    if (isSameBucket && currentServedBbox && isInsideServedBbox(map, currentServedBbox)) {
      store.setIsViewportLoading(false);
      return;
    }

    const committedBbox = getBboxFromMap(map);
    if (!committedBbox) return;

    // Clear previous pending request
    if (viewportTimerRef.current) clearTimeout(viewportTimerRef.current);
    viewportControllerRef.current?.abort();

    viewportTimerRef.current = setTimeout(() => {
      const requestKey = `${committedBbox}__${infoCategory}__${infoRegionCode ?? ''}__${bucket}__${committedViewport.level}`;
      if (requestKey === lastViewportKeyRef.current) return;
      lastViewportKeyRef.current = requestKey;

      const ctrl = new AbortController();
      viewportControllerRef.current = ctrl;
      const gen = ++requestGenRef.current;

      store.setIsViewportLoading(true);
      store.setViewportError(null);

      loadMapViewport({
        bbox: committedBbox,
        zoomLevel: committedViewport.level,
        category: infoCategory,
        preferPlaces: bucket === 'PLACE',
        ...(infoRegionCode ? { regionCode: infoRegionCode } : {}),
        signal: ctrl.signal,
      })
        .then((res) => {
          if (ctrl.signal.aborted) return;
          // Block stale responses from rapid zoom sequences
          if (gen !== requestGenRef.current) return;
          const responseScope = `${infoCategory}__${infoRegionCode ?? ''}__${bucket}__${committedViewport.level}`;
          const isMissingAggregate =
            res.renderMode !== 'PLACE'
            && (res.totalCountInViewport ?? 0) > 0
            && res.items.length === 0;
          if (isMissingAggregate) {
            lastViewportKeyRef.current = '';
            lastViewportScopeRef.current = '';
            if (lastSuccessfulViewportScopeRef.current !== responseScope) {
              store.setViewportResponse(res);
            }
            store.setViewportError('이 축척의 지도 집계를 준비하고 있어요');
            return;
          }
          viewportSnapshotRecoveryScopeRef.current = '';
          if (res.renderMode === 'PLACE') {
            const scope = `${infoCategory}__${infoRegionCode ?? ''}__${res.snapshotId ?? ''}`;
            const previous = placeCacheRef.current.scope === scope ? placeCacheRef.current.items : [];
            const items = mergePlaceViewportItems(previous, res.items);
            placeCacheRef.current = { scope, items };
            store.setViewportResponse({ ...res, items });
          } else {
            store.setViewportResponse(res);
          }
          lastSuccessfulViewportScopeRef.current = responseScope;
          lastViewportScopeRef.current = `${res.snapshotId}__${infoCategory}__${infoRegionCode ?? ''}__${bucket}__${committedViewport.level}`;
        })
        .catch((err: unknown) => {
          if (ctrl.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) return;
          if (gen !== requestGenRef.current) return;
          lastViewportKeyRef.current = '';
          lastViewportScopeRef.current = '';
          if (isOnmaruApiError(err) && err.code === 'SNAPSHOT_EXPIRED') {
            const recoveryScope = `${infoCategory}__${infoRegionCode ?? ''}`;
            if (viewportSnapshotRecoveryScopeRef.current === recoveryScope) {
              store.setViewportError('지도 기준이 만료됐어요. 다시 시도해 주세요');
              return;
            }
            viewportSnapshotRecoveryScopeRef.current = recoveryScope;
            store.setListItems([], 0, null, null);
            store.retryInfoList();
            store.retryInfoViewport();
            return;
          }
          if (isOnmaruApiError(err) && err.code === 'INVALID_REQUEST') {
            store.setViewportError('지도 요청 조건을 확인해 주세요');
            return;
          }
          if (isOnmaruApiError(err) && err.status === 503) {
            store.setViewportError('지도 서비스 연결이 원활하지 않아요. 다시 시도해 주세요');
            return;
          }
          store.setViewportError('지도 데이터를 불러오지 못했어요');
        })
        .finally(() => {
          if (!ctrl.signal.aborted) {
            store.setIsViewportLoading(false);
          }
        });
    }, VIEWPORT_DEBOUNCE_MS);

    return () => {
      if (viewportTimerRef.current) clearTimeout(viewportTimerRef.current);
      viewportControllerRef.current?.abort();
    };
  }, [
    enabled,
    map,
    mode,
    infoCategory,
    infoRegionCode,
    committedViewport.center.lat,
    committedViewport.center.lng,
    committedViewport.level,
    committedViewport.radius,
    infoViewportReloadNonce,
  ]);
}
