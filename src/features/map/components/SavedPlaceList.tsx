'use client';

import Link from 'next/link';
import styled from '@emotion/styled';
import { useLocale } from 'next-intl';
import { useExploreCopy } from '@/i18n/useExploreCopy';
import { buildLoginUrl, useAuth } from '@/features/auth';
import { meok, surface, typographyRole } from '@/design-system/tokens';
import { OniSearchEmpty } from '@/shared/components/OniSearchEmpty';
import { useBookmarkStore, type BookmarkedPlace } from '../hooks/useBookmarkStore';
import { useMapStore } from '../hooks/useMapStore';
import { focusMapOnPlace } from '../presentation/mapPlaceFocus';
import { loadCanonicalPlaceDetail } from '../services/canonicalPlaceDetail.service';
import { mapInfoCategoryToPlaceCategory } from '../services/infoMarker.service';
import type { Item } from '../types';
import { PlaceListItem } from './PlaceListItem';
import PlaceListSkeleton from './PlaceListSkeleton';

const Title = styled.h3`
  margin: 0;
  padding: 16px 14px 8px;
  font-size: 1rem;
  font-weight: 700;
  color: ${meok[900]};
  [data-theme='dark'] & { color: ${meok[100]}; }
`;

const List = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
`;

const Action = styled.button`
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0 18px;
  border: 0;
  border-radius: 9999px;
  background: #f5f5f4;
  color: ${meok[800]};
  font: inherit;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 600;
  text-decoration: none;
  cursor: pointer;
  [data-theme='dark'] & { background: ${surface.dark.card}; color: ${meok[100]}; }
`;

const LoginLink = Action.withComponent(Link);

// The saved-places API has no coordinates; rows omit the distance when they are missing.
function toItem(place: BookmarkedPlace) {
  return {
    id: place.id,
    name: place.name,
    category: mapInfoCategoryToPlaceCategory(place.category),
    lat: place.lat,
    lng: place.lng,
    addr: place.addr ?? '',
    image: place.image ?? null,
    tel: null,
    dist: null,
  } as Item;
}

async function openPlace({ id }: Item) {
  const store = useMapStore.getState();
  store.setSelectedId(id);
  store.setDetailId(id);
  store.setSheetSnap('full');
  try {
    const { mapx, mapy } = await loadCanonicalPlaceDetail(id, AbortSignal.timeout(10_000));
    const { map, detailId, panelOpen } = useMapStore.getState();
    if (map && detailId === id && mapx && mapy) focusMapOnPlace(map, mapy, mapx, panelOpen);
  } catch {
    // The detail panel reports its own load failure.
  }
}

export default function SavedPlaceList() {
  const copy = useExploreCopy();
  const locale = useLocale();
  const { isLoggedIn, isLoading } = useAuth();
  const places = useBookmarkStore((s) => s.bookmarks);
  const status = useBookmarkStore((s) => s.placeStatus);
  const retry = useBookmarkStore((s) => s.retryPlaces);
  const selectedId = useMapStore((s) => s.selectedId);
  const hoveredId = useMapStore((s) => s.hoveredId);
  const setHoveredId = useMapStore((s) => s.setHoveredId);

  let content;
  if (!isLoggedIn && !isLoading) {
    content = <OniSearchEmpty size="md" title={copy('LogInToSeeSaved')}
      action={<LoginLink href={buildLoginUrl(`/${locale}/map`)}>{copy('LogIn')}</LoginLink>} />;
  } else if (places.length) {
    content = <List role="list">
      {places.map((place, index) => (
        <PlaceListItem key={place.id} item={toItem(place)} index={index} pageIndex={Math.min(index, 10)}
          isSelected={place.id === selectedId} isHovered={place.id === hoveredId}
          onSelect={openPlace} onHover={setHoveredId} />
      ))}
    </List>;
  } else if (status === 'error') {
    content = <OniSearchEmpty size="md" title={copy('UnableToLoadPlaces')} description={copy('connectionRetry')}
      action={<Action type="button" onClick={() => void retry()}>{copy('Retry')}</Action>} />;
  } else if (status === 'ready') {
    content = <OniSearchEmpty size="md" title={copy('NoSavedPlaces')} description={copy('NoSavedPlacesHint')} />;
  } else {
    content = <PlaceListSkeleton />;
  }

  return <section aria-label={copy('Saved')}><Title>{copy('Saved')}</Title>{content}</section>;
}
