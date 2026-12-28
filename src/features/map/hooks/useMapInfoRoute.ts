'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { isInfoUrlReconciliationPending, normalizeInfoCategory } from '../domain/infoCategory';
import { mapModeSearch } from '../domain/mapModeUrl';
import { useMapStore } from './useMapStore';
import { useInfoMapData } from './useInfoMapData';

// Start the place query as soon as URL filters are applied, without waiting for list UI.
export function useMapInfoRoute() {
  const searchParams = useSearchParams();
  const mode = useMapStore((state) => state.mode);
  const queryCategory = searchParams?.get('category') || null;
  const queryRegionCode = searchParams?.get('regionCode') || null;
  const queryMode = searchParams?.get('mode') || null;
  const [infoUrlHydrated, setInfoUrlHydrated] = useState(false);
  const inboundInfoUrlPendingRef = useRef(false);

  // Apply inbound map mode and information filters on mount and history navigation.
  useEffect(() => {
    if (queryMode === 'info') {
      const store = useMapStore.getState();
      const normalizedCategory = normalizeInfoCategory(queryCategory);
      inboundInfoUrlPendingRef.current = store.mode !== 'info'
        || normalizedCategory !== store.infoCategory
        || queryRegionCode !== store.infoRegionCode;
      if (store.mode !== 'info') store.setMode('info');
      const current = useMapStore.getState();
      if (normalizedCategory !== current.infoCategory) {
        current.setInfoCategory(normalizedCategory);
      }
      if (queryRegionCode !== useMapStore.getState().infoRegionCode) {
        useMapStore.getState().setInfoRegionCode(queryRegionCode);
      }
    } else {
      inboundInfoUrlPendingRef.current = queryMode === 'warmth'
        && useMapStore.getState().mode !== 'warmth';
      if (queryMode === 'warmth' && useMapStore.getState().mode !== 'warmth') {
        useMapStore.getState().setMode('warmth');
      }
    }
    setInfoUrlHydrated(true);
  }, [queryCategory, queryMode, queryRegionCode]);

  useInfoMapData(infoUrlHydrated);

  const infoCategory = useMapStore((s) => s.infoCategory);
  const infoRegionCode = useMapStore((s) => s.infoRegionCode);
  useEffect(() => {
    if (!infoUrlHydrated) return;
    if (inboundInfoUrlPendingRef.current && queryMode !== mode) return;
    if (mode === 'info' && isInfoUrlReconciliationPending({
      inboundNavigationPending: inboundInfoUrlPendingRef.current,
      queryMode,
      queryCategory,
      queryRegionCode,
      selectedCategory: infoCategory,
      selectedRegionCode: infoRegionCode,
    })) return;
    inboundInfoUrlPendingRef.current = false;
    const nextSearch = mapModeSearch(window.location.search, mode, infoCategory, infoRegionCode);
    if (nextSearch !== window.location.search.slice(1)) {
      // These filters are client state. A pending route fetch can replay a previous tab.
      window.history.replaceState(null, '', `${window.location.pathname}?${nextSearch}${window.location.hash}`);
    }
  }, [
    infoCategory,
    infoRegionCode,
    infoUrlHydrated,
    mode,
    queryCategory,
    queryMode,
    queryRegionCode,
  ]);
}
