'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Global } from '@emotion/react';
import { gsap } from 'gsap';
import { useLocale, useTranslations } from 'next-intl';
import {
  advanceMarkerEntranceState,
  type MarkerEntranceState,
} from './markerEntrancePolicy';
import { useMapStore } from '../hooks/useMapStore';
import { getInfoPlaceMarkerPresentation, selectInfoMarkerItems } from '../services/infoMarker.service';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/public/player';
import { useStampStore } from '@/features/stamp/public/activity';
import {
  fadeInEl,
  retireOverlays,
  cancelActiveAnimations,
  canCrossfade,
  type ZoomDir,
} from '../presentation/overlayTransitionCoordinator';
import { styles } from './PlaceMarkers.styles';
import { applyBudget, cullToViewport } from './markerViewport';
import { reconcileMarker, type OverlayRecord } from './markerOverlay';
import { useMarkerSelection } from './useMarkerSelection';

export { CATEGORY_STYLES, renderCategoryIconSvg } from './markerCategory';

function burstIn(wrappers: HTMLDivElement[]): void {
  if (wrappers.length === 0) return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    gsap.set(wrappers, { scale: 1, opacity: 1 });
    return;
  }
  gsap.fromTo(
    wrappers,
    { scale: 0.4, opacity: 0 },
    {
      scale: 1,
      opacity: 1,
      duration: 0.5,
      ease: 'back.out(1.6)',
      stagger: { amount: Math.min(0.35, wrappers.length * 0.012), from: 'center' },
      overwrite: true,
    },
  );
}

export default function PlaceMarkers() {
  const locale = useLocale();
  const tGeo = useTranslations('map.geo');
  const travelLabels = useMemo(
    () => ({
      walkMin: (min: number) => tGeo('walkMin', { min }),
      driveMin: (min: number) => tGeo('driveMin', { min }),
      fromYou: tGeo('fromYou'),
      fromMapCenter: tGeo('fromMapCenter'),
    }),
    [tGeo],
  );
  const map = useMapStore((s) => s.map);
  const mode = useMapStore((s) => s.mode);
  const viewportItems = useMapStore((s) => s.viewportItems);
  const viewportRenderMode = useMapStore((s) => s.viewportRenderMode);
  const listItems = useMapStore((s) => s.listItems);
  const infoCategory = useMapStore((s) => s.infoCategory);
  const stories = useSorimaruAudioStore(s=>s.availableStories);
  const visited = useStampStore(s=>s.visitedPlaceIds);
  const selectedId = useMapStore((s) => s.selectedId);
  const hoveredId = useMapStore((s) => s.hoveredId);
  const detailId = useMapStore((s) => s.detailId);
  const userLocation = useMapStore((s) => s.userLocation);
  const searchCenter = useMapStore((s) => s.searchCenter);
  const committedLat = useMapStore((s) => s.committedViewport.center.lat);
  const committedLng = useMapStore((s) => s.committedViewport.center.lng);
  const committedLevel = useMapStore((s) => s.committedViewport.level);

  const overlayMapRef = useRef<Map<string, OverlayRecord>>(new Map());
  const prevRenderModeRef = useRef<string | null>(null);
  const prevLevelRef = useRef<number | null>(null);
  const activeAnimsRef = useRef<Animation[]>([]);
  const markerEntranceStateRef = useRef<MarkerEntranceState>({
    hasRendered: false,
    category: infoCategory,
    pendingCategory: false,
  });

  useEffect(() => {
    // Phase 3: detect renderMode boundary and zoom direction before touching overlays
    const prevRenderMode = prevRenderModeRef.current;
    const modeChanged = prevRenderMode !== null && prevRenderMode !== viewportRenderMode;
    const prevLevel = prevLevelRef.current;
    // Kakao: lower level = zoomed in, higher level = zoomed out
    const zoomDir: ZoomDir =
      prevLevel === null ? 'none'
      : committedLevel < prevLevel ? 'in'
      : committedLevel > prevLevel ? 'out'
      : 'none';
    prevRenderModeRef.current = viewportRenderMode ?? prevRenderMode;
    prevLevelRef.current = committedLevel;

    const presentation = getInfoPlaceMarkerPresentation(viewportRenderMode);
    const rawMarkerItems = presentation === 'full'
      ? selectInfoMarkerItems(viewportRenderMode, viewportItems)
      : [];
    const allActiveItems = rawMarkerItems.map((item) => {
      if (item.image) return item;
      const match = listItems.find((li) => li.placeId === item.id);
      return match?.thumbnailUrl ? { ...item, image: match.thumbnailUrl } : item;
    });
    const hideMarkers = !map || mode !== 'info' || allActiveItems.length === 0 || !window.kakao?.maps;
    if (hideMarkers || modeChanged) {
      cancelActiveAnimations(activeAnimsRef.current);
      overlayMapRef.current.forEach(record => record.unbind());
    }
    if (hideMarkers) {
      // On mode boundary with no new items, retire gracefully
      if (modeChanged && overlayMapRef.current.size > 0) {
        activeAnimsRef.current.push(...retireOverlays(Array.from(overlayMapRef.current.values())));
      } else {
        overlayMapRef.current.forEach((val: OverlayRecord) => val.overlay.setMap(null));
      }
      overlayMapRef.current.clear();
      return;
    }

    // On renderMode boundary: cancel stale animations, then retire current overlays
    if (modeChanged) {
      if (overlayMapRef.current.size > 0) {
        const outAnims = retireOverlays(Array.from(overlayMapRef.current.values()));
        activeAnimsRef.current.push(...outAnims);
        overlayMapRef.current.clear();
      }
    }

    // Phase 1: cull to viewport + overscan, then enforce overlay budget
    const culled = cullToViewport(allActiveItems, map);
    const degradedPath = allActiveItems.length > culled.length;
    const activeItems = applyBudget(culled, map);

    const entranceDecision = advanceMarkerEntranceState(markerEntranceStateRef.current, {
      category: infoCategory,
      markerCount: activeItems.length,
      reducedMotion: Boolean(
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
      ),
    });
    markerEntranceStateRef.current = entranceDecision.state;
    const shouldAnimate = entranceDecision.animate;
    const targetItems = activeItems;
    const targetIds = new Set(targetItems.map((item) => item.id));
    overlayMapRef.current.forEach((record, id) => {
      if (record.map !== map || !targetIds.has(id)) {
        record.unbind();
        record.overlay.setMap(null);
        overlayMapRef.current.delete(id);
      }
    });
    const entranceWrappers: HTMLDivElement[] = [];

    // Leave isolated place names visible. Dense neighbours expand on focus or selection.
    const projection = map.getProjection?.();
    const pixels = targetItems.length > 1 && projection?.containerPointFromCoords
      ? targetItems.map(item => projection.containerPointFromCoords(new window.kakao.maps.LatLng(item.lat, item.lng)))
      : [];
    targetItems.forEach((item, index) => {
      const point = pixels[index];
      const compact = !!point && pixels.some((other, i) => i !== index &&
        Math.abs(other.x - point.x) < 200 && Math.abs(other.y - point.y) < 48);
      const wrapper = reconcileMarker(overlayMapRef.current, {
        item, map, compact, selectedId, detailId, hoveredId, userLocation, searchCenter,
        locale, travelLabels,
        hasAudio: stories.some(story => story.linkedPlaceId === item.id),
        isVisited: Boolean(visited[item.id]),
      });
      if (wrapper) entranceWrappers.push(wrapper);
    });

    if (modeChanged && canCrossfade()) {
      // Mode boundary: WAAPI scale+fade-in, no GSAP burst; track for cancellation
      const inAnims = entranceWrappers
        .map((w) => fadeInEl(w, zoomDir, degradedPath))
        .filter((a): a is Animation => a !== null);
      activeAnimsRef.current.push(...inAnims);
    } else if (shouldAnimate) {
      // First entry or explicit category change: GSAP burst, capped to center 50
      burstIn(entranceWrappers.slice(0, 50));
      if (entranceWrappers.length > 50) {
        gsap.set(entranceWrappers.slice(50), { scale: 1, opacity: 1 });
      }
    }

  }, [
    map,
    mode,
    viewportItems,
    visited,
    stories,
    viewportRenderMode,
    infoCategory,
    userLocation,
    searchCenter,
    committedLat,
    committedLng,
    committedLevel,
    selectedId,
    hoveredId,
    detailId,
    locale,
    travelLabels,
  ]);

  useEffect(() => () => {
    cancelActiveAnimations(activeAnimsRef.current);
    overlayMapRef.current.forEach((record) => {
      record.unbind();
      record.overlay.setMap(null);
    });
    overlayMapRef.current.clear();
  }, []);

  useMarkerSelection(overlayMapRef, selectedId, hoveredId, detailId);

  return <Global styles={styles} />;
}
