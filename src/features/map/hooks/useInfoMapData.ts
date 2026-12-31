'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { isOnmaruApiError } from '@/shared/api/errors';
import { useMapStore } from './useMapStore';
import { listInfoPlaces, loadMapViewport } from '@/features/map/services/infoMap.service';
import { useCatalog } from './useCatalogSearch';
import { resolveViewportRenderMode } from '@/features/map/domain/viewportRenderMode';
import { boundsKey } from './mapCell';
import { mapBrowseCache } from './mapBrowseCache';
import type { InfoPlacePage, MapViewportResponse, KakaoMap, ViewportItemBounds } from '@/features/map/types';

// ponytail: removed second debounce layer; idle settle in useKakaoMap (~150ms) is the single gate
const VIEWPORT_DEBOUNCE_MS = 0;
const LIST_AUTO_RETRY_LIMIT = 1;
const LIST_AUTO_RETRY_BASE_MS = 400;
const BBOX_EXPAND_RATIO = 0.10;
const BBOX_EDGE_THRESHOLD = 0.04;

function isTransient(error: unknown) {
  return isOnmaruApiError(error) && (
    [404, 408, 502, 503, 504].includes(error.status) ||
    error.code === 'NETWORK_ERROR' || error.code === 'REQUEST_TIMEOUT'
  );
}

function getBboxFromMap(map: KakaoMap, margin = BBOX_EXPAND_RATIO): string {
  const bounds = map.getBounds?.();
  if (!bounds) return '';
  const sw = bounds.getSouthWest();
  const ne = bounds.getNorthEast();
  const minLng = sw.getLng();
  const minLat = sw.getLat();
  const maxLng = ne.getLng();
  const maxLat = ne.getLat();

  // Only broad aggregates use a small buffer for panning
  const dLat = (maxLat - minLat) * margin;
  const dLng = (maxLng - minLng) * margin;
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

export function useInfoMapData(hydrated = true) {
  const searching = useCatalog(s => !!s.request);
  const enabled = hydrated && !searching;
  const map = useMapStore((s) => s.globalBounds ?? s.map);
  const mode = useMapStore((s) => s.mode);
  const infoCategory = useMapStore((s) => s.infoCategory);
  const infoRegionCode = useMapStore((s) => s.infoRegionCode);
  const userLocation = useMapStore((s) => s.userLocation);
  const committedViewport = useMapStore((s) => s.committedViewport);
  const infoListReloadNonce = useMapStore((s) => s.infoListReloadNonce);
  const infoViewportReloadNonce = useMapStore((s) => s.infoViewportReloadNonce);

  const activePage = useRef<InfoPlacePage | null>(null);
  const [pages] = useState(() => mapBrowseCache<InfoPlacePage & { bounds?: string }>());
  const [pins] = useState(() => mapBrowseCache<MapViewportResponse>());
  useEffect(() => {
    function reset() {
      activePage.current = null;
      pages.clear();
      pins.clear();
    }
    reset();
    window.addEventListener('onmaru:session-changed', reset);
    window.addEventListener('onmaru:saved-place-changed', pages.clear);
    return () => {
      window.removeEventListener('onmaru:session-changed', reset);
      window.removeEventListener('onmaru:saved-place-changed', pages.clear);
    };
  }, [pages, pins, map, infoListReloadNonce, infoViewportReloadNonce]);

  // Track last issued viewport request key to dedupe cluster click + idle
  const lastViewportKeyRef = useRef<string>('');
  const lastViewportScopeRef = useRef<string>('');
  const lastSuccessfulViewportScopeRef = useRef<string>('');
  const listSnapshotRecoveryScopeRef = useRef<string>('');
  const viewportSnapshotRecoveryScopeRef = useRef<string>('');
  const lastViewportReloadNonceRef = useRef(infoViewportReloadNonce);
  const viewportControllerRef = useRef<AbortController | null>(null);
  const viewportTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [mapDelayed, setMapDelayed] = useState(false);
  useEffect(() => {
    if (map || !enabled) return;
    const timer = setTimeout(() => setMapDelayed(true), 1500);
    return () => clearTimeout(timer);
  }, [map, enabled]);

  // Snapshot the bounds only after the map has settled. A region filter owns its own scope.
  const listBbox = useMemo(() => {
    if (!map || infoRegionCode || !committedViewport) return undefined;
    return getBboxFromMap(map, 0) || undefined;
  }, [map, infoRegionCode, committedViewport]);
  // Generation counter: each new request gets a unique gen; stale responses
  // (from rapid zoom sequences that abort mid-flight) are blocked even if
  // AbortController races or signal check happens after .then() starts.
  const requestGenRef = useRef(0);
  // 딥링크 진입 직후 목록 서비스가 일시적으로 503을 내면 사용자가 새로고침하지 않아도 다시 시도한다.
  const listAutoRetryRef = useRef(0);

  useEffect(() => {
    listAutoRetryRef.current = 0;
  }, [enabled, mode, infoCategory, infoRegionCode, listBbox, userLocation?.lat, userLocation?.lng]);

  // ── Places list ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!enabled || mode !== 'info' || (!map && !mapDelayed && !infoRegionCode)) return;

    const ctrl = new AbortController();
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    const store = useMapStore.getState();
    const area = listBbox && boundsKey(listBbox, committedViewport.level);
    const key = JSON.stringify([infoCategory, infoRegionCode, area, userLocation?.lat, userLocation?.lng, document.documentElement.lang]);
    const cached = pages.get(key);
    // Pagination must use the exact bounds that issued the cursor.
    const bounds = cached?.bounds ?? listBbox;
    if (store.listBbox !== bounds) {
      useMapStore.setState({ listBbox: bounds, listNextCursor: null, listSnapshotId: null, listItems: [], listTotalCount: 0 });
    }
    const unsubscribe = useMapStore.subscribe((next, prev) => {
      if (next.listItems.length <= prev.listItems.length || next.listItems.length <= 20 ||
          next.listBbox !== bounds || next.listSnapshotId !== prev.listSnapshotId) return;
      const first = pages.get(key);
      if (first && first.snapshot.id === next.listSnapshotId) {
        first.items = next.listItems;
        first.nextCursor = next.listNextCursor;
      }
    });
    store.setListError(null);
    if (cached) {
      if (infoRegionCode && !store.infoRegionName && cached.items[0]?.region?.name) {
        store.setInfoRegionCode(infoRegionCode, cached.items[0].region.name);
      }
      // Returning from warmth may already have several pages and a later cursor.
      if (store.listBbox !== bounds || activePage.current !== cached || store.listSnapshotId !== cached.snapshot.id) {
        store.setListItems(cached.items, cached.totalCount, cached.nextCursor, cached.snapshot.id);
      }
      activePage.current = cached;
      store.setIsListLoading(false);
      return unsubscribe;
    }
    store.setIsListLoading(true);
    listInfoPlaces({
      limit: 20,
      bbox: listBbox,
      category: infoCategory,
      regionCode: infoRegionCode,
      ...(userLocation ? { sort: 'DISTANCE', lat: userLocation.lat, lng: userLocation.lng } : {}),
      signal: ctrl.signal,
    })
      .then((page) => {
        if (ctrl.signal.aborted) return;
        listSnapshotRecoveryScopeRef.current = '';
        listAutoRetryRef.current = 0;
        const entry = { ...page, bounds };
        activePage.current = entry;
        pages.put(key, entry);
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
        if (isTransient(err)) {
          if (listAutoRetryRef.current < LIST_AUTO_RETRY_LIMIT) {
            listAutoRetryRef.current += 1;
            const attempt = listAutoRetryRef.current;
            // 로딩 상태를 유지한 채 잠시 뒤 자동 재요청한다(retryInfoList는 목록 effect를 다시 실행).
            retryTimer = setTimeout(() => useMapStore.getState().retryInfoList(), LIST_AUTO_RETRY_BASE_MS * attempt);
            return;
          }
          store.setListError('목록 서비스 연결이 원활하지 않아요. 다시 시도해 주세요');
          return;
        }
        store.setListError('장소 목록을 불러오지 못했어요');
      })
      .finally(() => {
        if (!ctrl.signal.aborted && retryTimer === undefined) {
          store.setIsListLoading(false);
        }
      });

    return () => {
      unsubscribe();
      clearTimeout(retryTimer);
      ctrl.abort();
    };
  }, [enabled, mode, infoCategory, infoRegionCode, listBbox, userLocation?.lat, userLocation?.lng, infoListReloadNonce, map, mapDelayed, pages, committedViewport.level]);

  // ── Viewport ───────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!enabled || mode !== 'info' || !map) {
      lastViewportKeyRef.current = '';
      lastViewportScopeRef.current = '';
      useMapStore.getState().setIsViewportLoading(false);
      return;
    }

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
    if (committedViewport.level > 5 && isSameBucket && currentServedBbox && isInsideServedBbox(map, currentServedBbox)) {
      store.setIsViewportLoading(false);
      return;
    }

    const committedBbox = getBboxFromMap(map, committedViewport.level <= 5 ? 0 : BBOX_EXPAND_RATIO);
    if (!committedBbox) {
      store.setIsViewportLoading(false);
      return;
    }

    // Clear previous pending request
    if (viewportTimerRef.current) clearTimeout(viewportTimerRef.current);
    viewportControllerRef.current?.abort();

    viewportTimerRef.current = setTimeout(() => {
      const requestKey = `${boundsKey(committedBbox, committedViewport.level)}__${infoCategory}__${infoRegionCode ?? ''}__${bucket}__${committedViewport.level}`;
      if (requestKey === lastViewportKeyRef.current && lastViewportScopeRef.current === cacheKey) {
        store.setIsViewportLoading(false);
        return;
      }

      const ctrl = new AbortController();
      viewportControllerRef.current = ctrl;
      const gen = ++requestGenRef.current;

      const key = JSON.stringify([requestKey, window.innerWidth, window.innerHeight, document.documentElement.lang]);
      const cached = pins.get(key);
      store.setViewportError(null);
      if (cached) {
        lastViewportKeyRef.current = requestKey;
        const scope = `${infoCategory}__${infoRegionCode ?? ''}__${bucket}__${committedViewport.level}`;
        lastSuccessfulViewportScopeRef.current = scope;
        lastViewportScopeRef.current = `${cached.snapshotId}__${scope}`;
        store.setViewportResponse(cached);
        store.setIsViewportLoading(false);
        return;
      }
      store.setIsViewportLoading(true);

      const request = () => loadMapViewport({
        bbox: committedBbox,
        zoomLevel: committedViewport.level,
        category: infoCategory,
        ...(infoRegionCode ? { regionCode: infoRegionCode } : {}),
        signal: ctrl.signal,
      });
      request()
        .catch(async (error: unknown) => {
          if (!isTransient(error) || ctrl.signal.aborted) throw error;
          await new Promise(resolve => setTimeout(resolve, LIST_AUTO_RETRY_BASE_MS));
          if (ctrl.signal.aborted) throw error;
          return request();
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
          pins.put(key, res);
          viewportSnapshotRecoveryScopeRef.current = '';
          lastViewportKeyRef.current = requestKey;
          store.setViewportResponse(res);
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
          if (isTransient(err)) {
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
    pins,
  ]);
}
