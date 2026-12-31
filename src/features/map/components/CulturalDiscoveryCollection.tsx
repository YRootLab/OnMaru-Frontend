'use client';

import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import {
  Home01Icon,
  Restaurant01Icon,
  PaintBrush01Icon,
  Store01Icon,
} from '@hugeicons/core-free-icons';
import { useTranslations } from 'next-intl';
import type { CulturalCollection, CulturalCollectionPath } from '@/features/map/domain/culturalCollection';
import type { Item, PlaceCategory } from '@/features/map/types';
import { CATEGORY_STYLES } from './PlaceMarkers';
import SavePlaceButton from './MapSaveButton';
import { isHanok } from '@/features/map/utils/isHanok';

function placeCategoryLabel(place: Item): string {
  const hanok = isHanok(place);
  switch (place.category) {
    case 'stay': return hanok ? '한옥 숙소' : '주변 숙소';
    case 'cafe': return hanok ? '한옥 카페' : '일반 카페';
    case 'food': return hanok ? '전통 맛집' : '일반 음식점';
    case 'spot': return '고택';
    case 'market': return '전통 시장';
    case 'culture': return '문화유산';
    case 'experience': return '전통 체험';
    case 'festival': return '축제';
    default: return '명소';
  }
}

const PATH_ICONS: Record<string, typeof Home01Icon> = {
  stay: Home01Icon,
  food: Restaurant01Icon,
  experience: PaintBrush01Icon,
  market: Store01Icon,
};

const Section = styled.section`
  padding: 0 16px 14px;
`;

const Title = styled.h2`
  margin: 0;
  color: inherit;
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.4;
`;

const Subtitle = styled.p`
  margin: 7px 0 14px;
  color: inherit;
  font-size: 0.875rem;
  line-height: 1.55;
`;

const Paths = styled.div`
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
`;

const PathButton = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 46px;
  padding: 8px 12px;
  border: none;
  border-radius: 10px;
  background: rgba(80, 78, 70, .06);
  color: inherit;
  font: inherit;
  font-size: 15px;
  font-weight: 500;
  letter-spacing: -.025em;
  cursor: pointer;
  svg { flex: none; opacity: .8; }
  [data-theme='dark'] & { background: #ffffff0e; }
  &&:hover, &&:focus-visible { background: #ff73141a; color: var(--accent, inherit); }
  &:focus-visible { outline: 2px solid currentColor; outline-offset: -2px; }
  @media (prefers-reduced-motion: no-preference) {
    transition: background .15s, color .15s, transform .15s;
    &:active { transform: scale(.98); }
  }
`;

const Places = styled.div`
  display: grid;
  gap: 6px;
`;

const PlaceItem = styled.div`
  position: relative;
  min-width: 0;
`;

const PlaceRow = styled.button`
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  min-height: 48px;
  padding: 10px 40px 10px 12px;
  border: none;
  border-radius: var(--radius-md);
  background: #f8f8f7;
  color: #303030;
  font: inherit;
  font-size: 0.875rem;
  font-weight: 500;
  letter-spacing: -0.015em;
  text-align: left;
  transition: background-color 150ms ease, transform 150ms ease;
  cursor: pointer;

  &:hover {
    background: #ededeb;
    color: inherit;
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.05);
    color: #e5e5e3;

    &:hover {
      background: rgba(255, 255, 255, 0.09);
      color: #ffffff;
    }
  }

  &:focus-visible {
    outline: 2px solid #475569;
    outline-offset: 2px;
  }

  &:active {
    transform: translateY(1px);
  }
`;

const PlaceName = styled.span`
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
`;

const PlaceCategoryTag = styled.span<{ $category: PlaceCategory }>`
  display: inline-flex;
  align-items: center;
  flex-shrink: 0;
  padding: 2px 7px;
  border-radius: 6px;
  font-size: 0.6875rem;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: -0.01em;
  color: ${({ $category }) => CATEGORY_STYLES[$category]?.main || '#475569'};
  background: ${({ $category }) => CATEGORY_STYLES[$category]?.lightBg || 'rgba(78, 89, 104, 0.08)'};

  [data-theme='dark'] & {
    color: ${({ $category }) => CATEGORY_STYLES[$category]?.lightBorder || '#94a3b8'};
    background: ${({ $category }) => {
      const c = CATEGORY_STYLES[$category]?.main;
      return c ? `${c}20` : 'rgba(255, 255, 255, 0.08)';
    }};
  }
`;

const PlaceSaveSlot = styled.span`
  position: absolute;
  right: 8px;
  top: 50%;
  transform: translateY(-50%);
`;

const DEFAULT_MAX_PLACES = 4;

interface Props {
  collection: CulturalCollection;
  places: Item[];
  loading: boolean;
  maxPlaces?: number;
  onPlaceSelect: (place: Item) => void;
  onPathSelect: (path: CulturalCollectionPath) => void;
}

export default function CulturalDiscoveryCollection({
  collection,
  places,
  loading,
  maxPlaces = DEFAULT_MAX_PLACES,
  onPlaceSelect,
  onPathSelect,
}: Props) {
  const t = useTranslations('map.editorial');
  const allReferenced = collection.placeRefs.length === 0
    ? places.filter((place) => place.isTraditional)
    : places.filter((place) => collection.placeRefs.some((ref) => ref.placeId === place.id));
  const referenced = allReferenced.slice(0, maxPlaces);

  return (
    <Section aria-busy={loading} aria-label={t('ariaLabel')}>
      {maxPlaces > 0 && <>
        <Title>{collection.title.ko}</Title>
        <Subtitle>{collection.subtitle.ko}</Subtitle>
      </>}
      {collection.paths && collection.paths.length > 0 && (
        <Paths aria-label="한국 생활문화 탐색">
          {collection.paths.map((path) => (
            <PathButton key={path.id} type="button" onClick={() => onPathSelect(path)}>
              <HugeiconsIcon icon={PATH_ICONS[path.category] ?? Home01Icon} size={18} aria-hidden />
              {path.label}
            </PathButton>
          ))}
        </Paths>
      )}
      {referenced.length > 0 && <Places>
        {referenced.map((place) => (
          <PlaceItem key={place.id}>
            <PlaceRow type="button" aria-label={place.name} onClick={() => onPlaceSelect(place)}>
              <PlaceCategoryTag $category={place.category}>
                {placeCategoryLabel(place)}
              </PlaceCategoryTag>
              <PlaceName>{place.name}</PlaceName>
            </PlaceRow>
            <PlaceSaveSlot>
              <SavePlaceButton placeId={place.id} placeName={place.name} initialSaved={place.savedByMe} compact />
            </PlaceSaveSlot>
          </PlaceItem>
        ))}
      </Places>}
    </Section>
  );
}
