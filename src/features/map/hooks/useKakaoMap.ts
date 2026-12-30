'use client';

import { useCallback, useEffect, useRef, type RefObject } from 'react';
import {
  VIEWPORT_SETTLE_MS,
  shouldCommitViewport,
  type ViewportSnapshot,
} from '@/features/map/domain/viewportRefreshPolicy';
import type { KakaoMap, LatLng } from '@/features/map/types';
import { distanceInMeters } from '@/features/map/utils/geo';
import { useMapStore } from './useMapStore';


export { KAKAO_SDK_SRC } from '../infrastructure/kakaoSdk';

export { distanceInMeters };

export function snapshotFromMap(
  map: KakaoMap,
  overrides: { center?: LatLng; level?: number } = {},
): ViewportSnapshot {
  const mapCenter = map.getCenter();
  const center = overrides.center ?? {
    lat: mapCenter.getLat(),
    lng: mapCenter.getLng(),
  };
  const bounds = map.getBounds?.();
  const southWest = bounds?.getSouthWest?.();
  const northEast = bounds?.getNorthEast?.();
  const radius = southWest && northEast
    ? distanceInMeters(
        { lat: southWest.getLat(), lng: southWest.getLng() },
        { lat: northEast.getLat(), lng: northEast.getLng() },
      ) / 2
    : 3_000;

  return {
    center,
    level: overrides.level ?? map.getLevel(),
    radius: Math.max(1, Math.round(radius)),
  };
}




export function useKakaoMap(containerRef: RefObject<HTMLDivElement | null>) {
  const createdRef = useRef(false);
  const disposeRef = useRef<(() => void) | null>(null);
  const initializationGenerationRef = useRef(0);

  const initMap = useCallback(() => {
    const container = containerRef.current;
    if (createdRef.current || !container || typeof window.kakao?.maps?.load !== 'function') return;
    createdRef.current = true;
    const generation = initializationGenerationRef.current;

    window.kakao.maps.load(() => {
      if (generation !== initializationGenerationRef.current) return;
      const { center, level, setMap, setCenter, initializeCommittedViewport } = useMapStore.getState();
      container.dataset.onmaruMapCanvas = '';
      const map = new window.kakao.maps.Map(container, {
        center: new window.kakao.maps.LatLng(center.lat, center.lng),
        level,
      });

      let debounceTimer: ReturnType<typeof setTimeout> | null = null;

      initializeCommittedViewport(snapshotFromMap(map));

      const onIdle = () => {
        if (generation !== initializationGenerationRef.current) return;
        const current = snapshotFromMap(map);
        setCenter(current.center, current.level);

        if (debounceTimer) clearTimeout(debounceTimer);
        const scheduledReloadNonce = useMapStore.getState().reloadNonce;
        debounceTimer = setTimeout(() => {
          const store = useMapStore.getState();
          if (store.reloadNonce !== scheduledReloadNonce) return;

          const latest = snapshotFromMap(map);
          if (shouldCommitViewport(latest, store.committedViewport)) {
            store.commitViewportSearch(latest);
          }
        }, VIEWPORT_SETTLE_MS);
      };

      const events = window.kakao.maps.event;
      events.addListener(map, 'idle', onIdle);

      disposeRef.current = () => {
        if (debounceTimer) clearTimeout(debounceTimer);
        events.removeListener(map, 'idle', onIdle);
      };

      setMap(map);
    });
  }, [containerRef]);

  const resetMapInitialization = useCallback(() => {
    initializationGenerationRef.current += 1;
    disposeRef.current?.();
    disposeRef.current = null;
    createdRef.current = false;
    useMapStore.getState().setIsLocating(false);
    useMapStore.getState().setMap(null);
  }, []);


  useEffect(() => {
    initMap();
    return resetMapInitialization;
  }, [initMap, resetMapInitialization]);

  return { initMap, resetMapInitialization };
}
