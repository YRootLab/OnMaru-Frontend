'use client';

import { useExploreCopy } from '@/i18n/useExploreCopy';
import { useLocale } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { StaySuggestions } from './StaySuggestions';
import { ExploreTools } from './ExploreTools';
import { CatalogList } from './CatalogList';
import { useCatalog } from '../hooks/useCatalogSearch';
import SearchBar from './SearchBar';
import SavedPlaceList from './SavedPlaceList';
import PlaceListSkeleton from './PlaceListSkeleton';
import { isOnmaruApiError } from '@/shared/api/errors';
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, ChevronLeftIcon, ListIcon, RotateCcwIcon, Location01Icon } from '@hugeicons/core-free-icons'
import { meok, surface, typographyRole } from '@/design-system/tokens';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { listInfoPlaces } from '@/features/map/services/infoMap.service';
import { mapInfoPlaceToItem } from '@/features/map/services/infoMarker.service';
import { PlaceListItem } from './PlaceListItem';
import { OniSearchEmpty } from '@/shared/components/OniSearchEmpty';
import { MAP_INFO_CATEGORY_LABELS as CATEGORY_LABELS, type Item } from '@/features/map/types';
import InfoMapEditorialFeed from './InfoMapEditorialFeed';
import FestivalExhibitionCarousel from './feed/FestivalExhibitionCarousel';
import SorimaruSpotlightBanner from './feed/SorimaruSpotlightBanner';
import TodayHanokHero from './feed/TodayHanokHero';
import { useFestivals } from '@/features/journey-curator/public/festivals';
import { focusMapOnPlace } from '@/features/map/presentation/mapPlaceFocus';
import { useInfoMapHomeNavigation } from '@/features/map/presentation/useInfoMapHomeNavigation';
import { useInfoMapPresentation } from '@/features/map/presentation/useInfoMapPresentation';


const StickyHeader = styled.div`
  position: sticky;
  top: 0;
  z-index: 5;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 14px 8px;
  background: #ffffff;
  [data-theme='dark'] & { background: ${surface.dark.card}; }
`;

const CountLabel = styled.span`
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 1rem;
  font-weight: 700;
  color: ${meok[900]};
  letter-spacing: -0.02em;
  [data-theme='dark'] & { color: ${meok[100]}; }
`;

const Breadcrumb = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 16px 14px 12px;
  font-size: ${typographyRole.label.fontSize};
  color: ${meok[500]};
`;

const BreadcrumbBtn = styled.button`
  display: flex;
  align-items: center;
  gap: 2px;
  background: none;
  border: none;
  padding: 0;
  font-family: inherit;
  font-size: inherit;
  color: ${meok[600]};
  cursor: pointer;
  &:hover { color: ${meok[900]}; }
  [data-theme='dark'] & { color: ${meok[400]}; }
`;

const ListContainer = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const Sentinel = styled.div`
  height: 1px;
`;

const LoadingMore = styled.div`
  text-align: center;
  padding: 16px;
  font-size: ${typographyRole.label.fontSize};
  color: ${meok[400]};
`;

const InlineError = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 6px 14px 10px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f5f5f4;
  color: ${meok[700]};
  font-size: ${typographyRole.label.fontSize};

  & > span {
    flex: 1;
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.06);
    color: ${meok[200]};
  }
`;

const RegionSection = styled.div`
  padding: 4px 14px 14px;
`;

const RegionSectionTitle = styled.h3`
  margin: 0 0 10px;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 700;
  color: ${meok[900]};
  letter-spacing: -0.02em;
  display: flex;
  align-items: center;
  gap: 6px;
  [data-theme='dark'] & { color: ${meok[100]}; }
`;

const ExpandStay = styled.button`
  display: block;
  width: calc(100% - 32px);
  margin: 12px 16px;
  min-height: 46px;
  border: 0;
  border-radius: 10px;
  background: var(--color-bg-surface);
  color: #453d32;
  [data-theme='dark'] & { background:#ffffff0f; color:#eee7dc; }
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  &:hover, &:focus-visible { background: #8882; }
`;

function widenMap() {
  const { map } = useMapStore.getState();
  if (map) map.setLevel(Math.min(10, map.getLevel() + 2), { animate: true });
}

const RegionChips = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

const RegionChip = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 7px 14px;
  border-radius: 9999px;
  border: 1px solid ${meok[200]};
  background: #ffffff;
  font: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  color: ${meok[700]};
  cursor: pointer;
  transition: all 150ms ease;
  &:hover { background: ${meok[100]}; color: ${meok[900]}; border-color: ${meok[300]}; }
  [data-theme='dark'] & {
    background: rgba(255,255,255,0.06);
    border-color: rgba(255,255,255,0.1);
    color: ${meok[300]};
    &:hover { background: rgba(255,255,255,0.12); color: ${meok[100]}; }
  }
`;

const FestivalSection = styled.div`
  padding: 8px 0 6px;
`;

const RetryBtn = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 34px;
  padding: 0 14px;
  border-radius: 9999px;
  background: rgba(78, 89, 104, 0.08);
  color: ${meok[700]};
  font-family: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  cursor: pointer;
  border: none;
  margin-top: 4px;
`;

const MobileSearch = styled.div`
  padding: 10px 14px 0;
  @media (min-width:1024px) { display:none; }
`;

export default function InfoPlaceList() {
  const active = useCatalog(s => !!s.request);
  const saved = useMapStore(s => s.category === 'bookmark');
  return <>
    <MobileSearch><SearchBar /></MobileSearch>
    {active ? <CatalogList /> : saved ? <SavedPlaceList /> : <BrowsePlaces />}
  </>;
}

function BrowsePlaces() {
  const english = useLocale() !== 'ko';
  const copy = useExploreCopy();
  const infoCategory = useMapStore((s) => s.infoCategory);
  const canZoomOut = useMapStore((s) => !!s.map && s.level < 10);
  const infoRegionCode = useMapStore((s) => s.infoRegionCode);
  const listItems = useMapStore((s) => s.listItems);
  const listTotalCount = useMapStore((s) => s.listTotalCount);
  const isListLoading = useMapStore((s) => s.isListLoading);
  const listError = useMapStore((s) => s.listError);
  const selectedId = useMapStore((s) => s.selectedId);
  const hoveredId = useMapStore((s) => s.hoveredId);
  const setDetailId = useMapStore((s) => s.setDetailId);
  const setSelectedId = useMapStore((s) => s.setSelectedId);
  const setHoveredId = useMapStore((s) => s.setHoveredId);
  const infoRegionName = useMapStore((s) => s.infoRegionName);
  const setInfoRegionCode = useMapStore((s) => s.setInfoRegionCode);
  const retryInfoList = useMapStore((s) => s.retryInfoList);
  const [initialLoadTimedOut, setInitialLoadTimedOut] = useState(false);
  const {
    isInfoHome,
    returnToInfoHome,
  } = useInfoMapHomeNavigation();
  const { isDiscovery } = useInfoMapPresentation();

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadingMoreRef = useRef(false);
  const nextPageControllerRef = useRef<AbortController | null>(null);
  const cursorRecoveryScopeRef = useRef<string>('');

  useEffect(() => {
    cursorRecoveryScopeRef.current = '';
  }, [infoCategory, infoRegionCode]);

  const handleRetry = () => {
    cursorRecoveryScopeRef.current = '';
    setInitialLoadTimedOut(false);
    retryInfoList();
  };

  useEffect(() => {
    setInitialLoadTimedOut(false);
    if (!isListLoading || listItems.length > 0) {
      return;
    }
    const timer = window.setTimeout(() => setInitialLoadTimedOut(true), 12_000);
    return () => window.clearTimeout(timer);
  }, [infoCategory, infoRegionCode, isListLoading, listItems.length]);

  // Callback ref: sets up the IntersectionObserver when the sentinel element mounts,
  // so it works even when the sentinel first renders after listItems arrive.
  const sentinelRef = useCallback((el: HTMLDivElement | null) => {
    observerRef.current?.disconnect();
    observerRef.current = null;
    if (!el) {
      nextPageControllerRef.current?.abort();
      nextPageControllerRef.current = null;
      loadingMoreRef.current = false;
      return;
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        if (loadingMoreRef.current) return;
        const { listNextCursor: cursor, isListLoading: loading } = useMapStore.getState();
        if (!cursor || loading) return;

        loadingMoreRef.current = true;
        nextPageControllerRef.current?.abort();
        const ctrl = new AbortController();
        nextPageControllerRef.current = ctrl;
        const store = useMapStore.getState();
        const requestCategory = store.infoCategory;
        const requestRegionCode = store.infoRegionCode;
        const requestSnapshotId = store.listSnapshotId;
        store.setIsListLoading(true);

        const requestUserLocation = store.userLocation;
        listInfoPlaces({
          category: requestCategory,
          regionCode: requestRegionCode,
          cursor,
          limit: 20,
          bbox: store.listBbox,
          ...(requestUserLocation
            ? { sort: 'DISTANCE', lat: requestUserLocation.lat, lng: requestUserLocation.lng }
            : {}),
          signal: ctrl.signal,
        })
          .then((page) => {
            const s = useMapStore.getState();
            if (ctrl.signal.aborted || s.listBbox !== store.listBbox || s.infoCategory !== requestCategory || s.infoRegionCode !== requestRegionCode) return;
            if (s.listSnapshotId !== requestSnapshotId || page.snapshot.id !== requestSnapshotId) return;
            if (page.nextCursor === cursor) return; // guard: cursor not advancing
            s.appendListItems(page.items, page.nextCursor);
          })
          .catch((err: unknown) => {
            if (ctrl.signal.aborted || (err instanceof DOMException && err.name === 'AbortError')) return;
            if (isOnmaruApiError(err) && err.code === 'SNAPSHOT_EXPIRED') {
              const recoveryScope = `${requestCategory}__${requestRegionCode ?? ''}`;
              if (cursorRecoveryScopeRef.current === recoveryScope) {
                store.setListError('목록 기준이 만료됐어요. 다시 시도해 주세요');
                return;
              }
              cursorRecoveryScopeRef.current = recoveryScope;
              store.setIsListLoading(false);
              loadingMoreRef.current = false;
              store.setListItems([], 0, null, null);
              store.retryInfoList();
              return;
            }
            store.setListError('추가 목록을 불러오지 못했어요');
          })
          .finally(() => {
            if (nextPageControllerRef.current === ctrl) {
              nextPageControllerRef.current = null;
              const current = useMapStore.getState();
              if (current.listBbox === store.listBbox && current.listSnapshotId === requestSnapshotId
                  && current.infoCategory === requestCategory && current.infoRegionCode === requestRegionCode) {
                store.setIsListLoading(false);
              }
              loadingMoreRef.current = false;
            }
          });
      },
      { rootMargin: '120px' },
    );

    observerRef.current.observe(el);
  }, []);

  const handleSelect = (item: Item) => {
    setSelectedId(item.id);
    setDetailId(item.id);
    const { map, panelOpen } = useMapStore.getState();
    if (map && window.kakao?.maps) {
      focusMapOnPlace(map, item.lat, item.lng, panelOpen);
    }
    useMapStore.getState().setSheetSnap('full');
  };

  const categoryLabel = infoCategory === 'hanok'
    ? (copy('PlacesOnTheMap'))
    : CATEGORY_LABELS[infoCategory] ?? '장소';
  const headerTitle = infoCategory === 'hanok'
    ? (copy('PlacesOnTheMap'))
    : isListLoading && listItems.length === 0
      ? `${categoryLabel} 목록`
      : `${categoryLabel} ${listTotalCount.toLocaleString()}곳`;
  const editorialItems = useMemo(() => listItems.map(mapInfoPlaceToItem), [listItems]);

  const regionGroups = useMemo(() => {
    if (!isDiscovery || listItems.length === 0) return [];
    const counts = new Map<string, { code: string; name: string; count: number }>();
    for (const item of listItems) {
      const code = item.region.regionCode?.trim();
      const name = item.region.name?.trim();
      if (!code || !name) continue;
      const existing = counts.get(code);
      if (existing) existing.count++;
      else counts.set(code, { code, name, count: 1 });
    }
    return [...counts.values()].sort((a, b) => b.count - a.count);
  }, [isDiscovery, listItems]);

  // 지도 영역 목록에는 축제가 거의 없어서, 홈과 같은 전국 축제 데이터를 쓴다.
  const { data: festivalItems, loading: festivalsLoading, failed: festivalsFailed, retry: retryFestivals } = useFestivals();

  return (
    <div>
      {!isInfoHome && (
        <Breadcrumb>
          <BreadcrumbBtn
            type="button"
            onClick={returnToInfoHome}
            aria-label={(copy('MapHome'))}
          >
            <HugeiconsIcon icon={ChevronLeftIcon} size={13} strokeWidth={2} />
            {(copy('MapHome'))}
          </BreadcrumbBtn>
        </Breadcrumb>
      )}

      {isInfoHome && <ExploreTools regions={isDiscovery && regionGroups.length > 0 && (
        <RegionSection>
          <RegionSectionTitle>
            <HugeiconsIcon icon={Location01Icon} size={15} strokeWidth={2} color={meok[600]} />
            {(copy('BrowseRegions'))}
          </RegionSectionTitle>
          <RegionChips>
            {regionGroups.map((r) => (
              <RegionChip
                key={r.code}
                type="button"
                onClick={() => setInfoRegionCode(r.code, r.name)}
              >
                {r.name}
              </RegionChip>
            ))}
          </RegionChips>
        </RegionSection>
      )} themes={<InfoMapEditorialFeed
        items={editorialItems}
        loading={isListLoading}
        onPlaceSelect={handleSelect}
      />} />}

      {isDiscovery && <TodayHanokHero onSelect={handleSelect} />}
      {isDiscovery && <SorimaruSpotlightBanner />}

      {isDiscovery && (festivalsLoading || festivalItems.length > 0) && (
        <FestivalSection>
          <FestivalExhibitionCarousel
            festivals={festivalItems}
            loading={festivalsLoading}
            onSelect={handleSelect}
          />
        </FestivalSection>
      )}

      {isDiscovery && festivalsFailed && (
        <InlineError role="status">
          <HugeiconsIcon icon={AlertCircleIcon} size={15} strokeWidth={2} />
          <span>축제·기획전을 불러오지 못했어요</span>
          <RetryBtn type="button" onClick={retryFestivals} aria-label="축제·기획전 다시 시도">
            <HugeiconsIcon icon={RotateCcwIcon} size={14} strokeWidth={2} />
            {(copy('Retry'))}
          </RetryBtn>
        </InlineError>
      )}

      <StickyHeader>
        <CountLabel aria-live="polite">
          <HugeiconsIcon icon={ListIcon} size={15} color={meok[700]} strokeWidth={2} />
          <span>{headerTitle}</span>
        </CountLabel>
      </StickyHeader>

      {isListLoading && listItems.length === 0 && !initialLoadTimedOut ? (
        <PlaceListSkeleton />
      ) : listError && listItems.length === 0 ? (
        <OniSearchEmpty
          size="md"
          title={(copy('UnableToLoadPlaces'))}
          description={english ? copy('connectionRetry') : listError}
          action={
            <RetryBtn type="button" onClick={handleRetry}>
              <HugeiconsIcon icon={RotateCcwIcon} size={14} strokeWidth={2} />
              {(copy('Retry'))}
            </RetryBtn>
          }
        />
      ) : initialLoadTimedOut && isListLoading && !listError && listItems.length === 0 ? (
        <OniSearchEmpty
          size="md"
          title={(copy('ThisIsTakingLongerThanUsual'))}
          description={(copy('LoadingPlaces'))}
        />
      ) : listItems.length === 0 ? (
        <OniSearchEmpty
          size="md"
          title={(copy('NoPlacesFound'))}
          description={
            infoRegionName
              ? `${infoRegionName} 지역에는 이 카테고리의 장소가 아직 등록되지 않았어요.`
              : '지도를 넓히거나 ‘지역 이동’에서 다른 동네를 골라 보세요.'
          }
          action={
            infoRegionCode ? (
              <RetryBtn type="button" onClick={() => setInfoRegionCode(null)}>
                <span>{(copy('BrowseAllRegions'))}</span>
              </RetryBtn>
            ) : canZoomOut ? (
              <RetryBtn type="button" onClick={widenMap}>
                지도 넓혀서 다시 찾기
              </RetryBtn>
            ) : undefined
          }
        />
      ) : (
        <>
          {listError && (
            <InlineError role="status">
              <HugeiconsIcon icon={AlertCircleIcon} size={15} strokeWidth={2} />
              <span>{listError}</span>
              <RetryBtn type="button" onClick={handleRetry} aria-label={(copy('Retry'))}>
                <HugeiconsIcon icon={RotateCcwIcon} size={14} strokeWidth={2} />
                {(copy('Retry'))}
              </RetryBtn>
            </InlineError>
          )}
          <ListContainer role="list">
            {listItems.map((p, idx) => {
              const item = mapInfoPlaceToItem(p);
              return (
                <PlaceListItem
                  key={p.placeId}
                  item={item}
                  index={idx}
                  pageIndex={idx}
                  isSelected={item.id === selectedId}
                  isHovered={item.id === hoveredId}
                  onSelect={handleSelect}
                  onHover={setHoveredId}
                />
              );
            })}
          </ListContainer>

          {infoCategory === 'stay' && !infoRegionCode && canZoomOut && !isListLoading &&
            !listError && listTotalCount <= 3 && (
              <ExpandStay type="button" onClick={widenMap}>
                <span aria-hidden="true" style={{marginRight: 8}}>⤢</span>지도 넓혀서 숙소 더 찾기
              </ExpandStay>
            )}
          <Sentinel ref={sentinelRef} />
          {isListLoading && listItems.length > 0 && (
            <LoadingMore>{(copy('Loading'))}</LoadingMore>
          )}
        </>
      )}
      {infoCategory === 'stay' && !isListLoading && !listError && listTotalCount <= 3 && (
        <StaySuggestions />
      )}
    </div>
  );
}
