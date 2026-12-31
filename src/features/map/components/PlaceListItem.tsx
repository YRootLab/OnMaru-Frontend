'use client';

import { memo, useMemo, useEffect, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { placeRowPadding, placeRowGap, placeThumbnail } from './placeRowStyles';
import Image from 'next/image';
import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react'
import { BookOpen01Icon, Calendar01Icon, Coffee01Icon, HeadphonesIcon, Home01Icon, LandmarkIcon, ShoppingBag01Icon, SparklesIcon, UtensilsIcon } from '@hugeicons/core-free-icons'
import { lightPalette, meok, typographyRole } from '@/design-system/tokens';
import { useMapStore } from '@/features/map/hooks/useMapStore';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/public/player';
import { matchSorimaruStory } from '@/features/sorimaru-audio/public/explore';
import { calculateTravelEstimate, formatTravelEstimate } from '@/features/map/utils/geo';
import { isHanok } from '@/features/map/utils/isHanok';
import { containsHangul, localizeKoreanAddress, localizeKoreanPlaceName } from '@/shared/utils/romanizeKorean';
import { CATEGORY_STYLES } from './PlaceMarkers';
import type { Item, PlaceCategory } from '@/features/map/types';
import SavePlaceButton from './MapSaveButton';

interface PlaceListItemProps {
  item: Item;
  index: number;

  pageIndex: number;
  isSelected: boolean;
  isHovered: boolean;
  onSelect: (item: Item) => void;
  onHover: (id: string | null) => void;
}

const ItemContainer = styled(motion.li)`
  position: relative;
  padding: ${placeRowPadding};
  box-sizing: border-box;
  width: 100%;
  border-radius: 14px;
  transition: background-color 0.15s ease;

  [data-theme='dark'] & {
    &:hover {
      background: rgba(255, 255, 255, 0.04);
    }
  }
`;

const ItemButton = styled.button<{ $isSelected: boolean; $category?: PlaceCategory }>`
  position: relative;
  display: flex;
  align-items: center;
  gap: ${placeRowGap};
  width: 100%;
  box-sizing: border-box;
  padding: 0;

  border: none;
  background: transparent;
  text-align: left;
  cursor: pointer;
  outline: none;
  transition: all 0.18s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover {
    img {
      transform: scale(1.08);
    }
  }

  [data-theme='dark'] & {
    &:hover h4 {
      color: #ffffff;
    }
  }

  &:active {
    transform: scale(0.99);
  }

  &:focus-visible {
    outline: 2px solid ${meok[500]};
    outline-offset: 2px;
  }
`;

const SaveButtonSlot = styled.div`
  position: absolute;
  top: 9px;
  right: 14px;
  z-index: 3;
`;

const ThumbnailBox = styled.div<{ $isSelected?: boolean; $src?: string | null; $category?: PlaceCategory }>`
  position: relative;
  ${placeThumbnail}
  background-color: var(--photo-placeholder, #efefef);
  [data-theme=dark] & { --photo-placeholder: #383838; }
  overflow: hidden;
  ${({ $src }) =>
    $src
      ? `background-image: url("${$src}"); background-size: cover; background-position: center;`
      : ''}
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: ${({ $isSelected, $category }) =>
    $isSelected
      ? `0 0 0 2px ${($category && CATEGORY_STYLES[$category]?.main) || lightPalette.cheongrok[500]}`
      : 'none'};
  transition: box-shadow 0.2s ease;

  img {
    transform: scale(1.14);
    transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
    will-change: transform;
  }

`;

const FallbackIconWrapper = styled.div<{ $category?: PlaceCategory }>`
  color: ${({ $category }) => ($category && CATEGORY_STYLES[$category]?.main) || meok[400]};
  display: flex;
  align-items: center;
  justify-content: center;
`;

const Content = styled.div`
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  flex: 1;
  min-width: 0;
  padding: 2px 36px 2px 0;
`;

const Row1 = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
`;

const Title = styled.h4<{ $isSelected?: boolean }>`
  margin: 0;
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  color: ${meok[900]};
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: -0.025em;
  transition: color 0.15s ease;

  [data-theme='dark'] & {
    color: ${meok[100]};
  }
`;

const BadgeRow = styled.div`
  display: flex;
  align-items: center;
  gap: 5px;
  overflow: hidden;
  white-space: nowrap;
`;

const CategoryTag = styled.span<{ $category: PlaceCategory }>`
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 6px;
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 500;
  line-height: 1.4;
  color: ${({ $category }) => CATEGORY_STYLES[$category]?.main || meok[700]};
  background: ${({ $category }) => CATEGORY_STYLES[$category]?.lightBg || 'rgba(78, 89, 104, 0.08)'};
  flex-shrink: 0;
  letter-spacing: -0.01em;

  [data-theme='dark'] & {
    color: ${({ $category }) => CATEGORY_STYLES[$category]?.lightBorder || meok[300]};
    background: ${({ $category }) => {
      const color = CATEGORY_STYLES[$category]?.main;
      return color ? `${color}20` : 'rgba(255, 255, 255, 0.08)';
    }};
  }
`;

const SorimaruBadge = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px 6.5px;
  border-radius: 6px;
  font-size: ${typographyRole.caption.fontSize};
  font-weight: 700;
  line-height: 1.4;
  color: ${lightPalette.jangmi[700]};
  background: ${lightPalette.jangmi[50]};
  white-space: nowrap;
  flex-shrink: 0;
`;

const MetaRow = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: ${typographyRole.label.fontSize};
  color: ${meok[500]};
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.3;
`;

const DistanceHighlight = styled.span`
  font-weight: 700;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  color: ${meok[700]};
  font-variant-numeric: tabular-nums;
  letter-spacing: -0.01em;

  [data-theme='dark'] & {
    color: ${meok[200]};
  }
`;

const TravelTimeText = styled.span`
  font-weight: 500;
  color: ${meok[500]};
  font-size: ${typographyRole.label.fontSize};

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

const DotDivider = styled.span`
  color: ${meok[400]};
  font-size: ${typographyRole.caption.fontSize};
  padding: 0 1px;
`;

const DistrictText = styled.span`
  font-weight: 500;
  color: ${meok[500]};
  overflow: hidden;
  text-overflow: ellipsis;

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;


const CATEGORY_LABELS: Record<PlaceCategory, string> = {
  spot: '고택',
  experience: '전통 체험',
  culture: '문화유산',
  festival: '축제',
  stay: '한옥 숙소',
  food: '전통 맛집',
  cafe: '한옥 카페',
  market: '전통 시장',
};


function renderCategoryIcon(category: PlaceCategory) {
  switch (category) {
    case 'spot':
      return <HugeiconsIcon icon={LandmarkIcon} size={24} strokeWidth={2} />;
    case 'experience':
      return <HugeiconsIcon icon={SparklesIcon} size={24} strokeWidth={2} />;
    case 'culture':
      return <HugeiconsIcon icon={BookOpen01Icon} size={24} strokeWidth={2} />;
    case 'festival':
      return <HugeiconsIcon icon={Calendar01Icon} size={24} strokeWidth={2} />;
    case 'stay':
      return <HugeiconsIcon icon={Home01Icon} size={24} strokeWidth={2} />;
    case 'food':
      return <HugeiconsIcon icon={UtensilsIcon} size={24} strokeWidth={2} />;
    case 'cafe':
      return <HugeiconsIcon icon={Coffee01Icon} size={24} strokeWidth={2} />;
    case 'market':
      return <HugeiconsIcon icon={ShoppingBag01Icon} size={24} strokeWidth={2} />;
    default:
      return <HugeiconsIcon icon={LandmarkIcon} size={24} strokeWidth={2} />;
  }
}


function getDistrictFromAddr(addr?: string): string {
  if (!addr) return '';
  const parts = addr.split(' ');
  if (parts.length >= 2) {
    return `${parts[0]} ${parts[1]}`.replace(/특별자치도|특별자치시|광역시|도/g, '');
  }
  return addr;
}

function PlaceListItemComponent({
  item,
  index,
  pageIndex,
  isSelected,
  onSelect,
  onHover,
}: PlaceListItemProps) {
  const locale = useLocale();
  const t = useTranslations('map.listItem');
  const tGeo = useTranslations('map.geo');
  const userLocation = useMapStore((s) => s.userLocation);
  const center = useMapStore((s) => s.center);
  const availableStories = useSorimaruAudioStore((s) => s.availableStories);

  const travelEstimate = useMemo(() => {
    return calculateTravelEstimate(item, userLocation, center);
  }, [item, userLocation, center]);

  const formattedTravel = useMemo(
    () =>
      formatTravelEstimate(travelEstimate, {
        walkMin: (min) => tGeo('walkMin', { min }),
        driveMin: (min) => tGeo('driveMin', { min }),
        fromYou: tGeo('fromYou'),
        fromMapCenter: tGeo('fromMapCenter'),
      }),
    [travelEstimate, tGeo],
  );

  const hasSorimaru = useMemo(() => {
    return Boolean(matchSorimaruStory(item, availableStories));
  }, [item, availableStories]);

  const [failedUrls, setFailedUrls] = useState<string[]>([]);
  const [archive, setArchive] = useState<{ id: string; url: string }>();
  const original = item.image && !failedUrls.includes(item.image) ? item.image : null;
  const image = original || (archive?.id === item.id && !failedUrls.includes(archive.url) ? archive.url : null);
  useEffect(() => {
    if (original || !item.id.startsWith('p-tourapi-')) return;
    let active = true;
    void import('../services/archiveThumbnails').then(({ archiveThumbnails }) => {
      const url = archiveThumbnails.get(item.id);
      if (active && url) setArchive({ id: item.id, url });
    }).catch(() => { /* Keep the category icon if the archive is unavailable. */ });
    return () => { active = false; };
  }, [original, item.id]);

  const placeIsHanok = useMemo(() => item.isTraditional || isHanok(item), [item]);

  const cleanCatLabel = useMemo(() => {
    if (item.category === 'stay') return placeIsHanok ? t('catHanokStay') : t('catNearbyStay');
    if (item.category === 'cafe') return placeIsHanok ? t('catHanokCafe') : t('catGeneralCafe');
    if (item.category === 'food') return placeIsHanok ? t('catTraditionalFood') : t('catGeneralFood');
    if (item.category === 'spot') return t('catSpot');
    if (item.category === 'market') return t('catMarket');
    if (item.category === 'culture') return t('catCulture');
    if (item.category === 'experience') return t('catExperience');
    if (item.category === 'festival') return t('catFestival');
    return t('catDefault');
  }, [item.category, placeIsHanok, t]);

  const rawDistrict = getDistrictFromAddr(item.addr);
  const district =
    locale !== 'ko' && rawDistrict && containsHangul(rawDistrict)
      ? localizeKoreanAddress(rawDistrict, locale)
      : rawDistrict;

  return (
    <ItemContainer
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: pageIndex * 0.035, ease: [0.16, 1, 0.3, 1] }}
    >
      <ItemButton
        type="button"
        $isSelected={isSelected}
        $category={item.category}
        onClick={() => onSelect(item)}
        onMouseEnter={() => onHover(item.id)}
        onMouseLeave={() => onHover(null)}
        aria-current={isSelected ? 'true' : undefined}
        aria-expanded={isSelected}
      >
        <ThumbnailBox $isSelected={isSelected} $src={image} $category={item.category}>
          {image ? (
            <Image
              src={image}
              onError={() => setFailedUrls(urls => [...urls, image])}
              alt={localizeKoreanPlaceName(item.name, locale)}
              fill
              sizes="88px"
              style={{ objectFit: 'cover' }}
              unoptimized
            />
          ) : (
            <FallbackIconWrapper $category={item.category}>
              {renderCategoryIcon(item.category)}
            </FallbackIconWrapper>
          )}
        </ThumbnailBox>

        <Content>
          <Row1>
            <Title $isSelected={isSelected} title={item.name}>{localizeKoreanPlaceName(item.name, locale)}</Title>
          </Row1>

          <BadgeRow>
            <CategoryTag $category={item.category}>{item.cuisineLabel ?? cleanCatLabel}</CategoryTag>
            {hasSorimaru && (
              <SorimaruBadge title={t('sorimaruBadgeTitle')}>
                <HugeiconsIcon icon={HeadphonesIcon} size={10.5} />
                <span>{t('audioGuide')}</span>
              </SorimaruBadge>
            )}
          </BadgeRow>

          <MetaRow>
            {travelEstimate.distanceStr && (
              <DistanceHighlight>{travelEstimate.distanceStr}</DistanceHighlight>
            )}
            {formattedTravel.travelTimeStr && (
              <TravelTimeText>({formattedTravel.travelTimeStr})</TravelTimeText>
            )}
            {district && (
              <>
                <DotDivider>·</DotDivider>
                <DistrictText>{district}</DistrictText>
              </>
            )}
          </MetaRow>
        </Content>
      </ItemButton>

      <SaveButtonSlot>
        <SavePlaceButton
          placeId={item.id}
          placeName={item.name}
          initialSaved={item.savedByMe}
          compact
        />
      </SaveButtonSlot>
    </ItemContainer>
  );
}

export const PlaceListItem = memo(PlaceListItemComponent);
