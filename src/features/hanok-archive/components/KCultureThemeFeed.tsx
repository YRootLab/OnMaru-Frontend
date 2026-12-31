'use client';

import React, { useState } from 'react';
import { useTranslations } from 'next-intl';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { motion, LayoutGroup, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react'
import { ChevronLeftIcon, ChevronRightIcon, ClapperboardIcon, ExternalLinkIcon, Film01Icon, HashtagIcon, HeartIcon, MapPinIcon, Music02Icon, SparklesIcon } from '@hugeicons/core-free-icons'
import { meok, lightPalette, typographyRole, mq } from '@/design-system/tokens';
import SectionHeader from '@/features/hanok-archive/components/SectionHeader';
import { useKCultureThemes } from '@/features/hanok-archive/hooks/useKCultureThemes';
import type { ScreenHanokItem, ScreenHanokMediaType } from '@/features/hanok-archive/services/screenHanok.service';


function getMediaIcon(mediaType: string, size = 14) {
  switch (mediaType) {
    case 'K_DRAMA': return <HugeiconsIcon icon={ClapperboardIcon} size={size} strokeWidth={2} />;
    case 'CINEMA':  return <HugeiconsIcon icon={Film01Icon} size={size} strokeWidth={2} />;
    case 'KPOP':    return <HugeiconsIcon icon={Music02Icon} size={size} strokeWidth={2} />;
    default:        return <HugeiconsIcon icon={SparklesIcon} size={size} strokeWidth={2} />;
  }
}


const FilterRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 4px 0 12px;
`;

const FilterChip = styled.button<{ $active: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border-radius: 9999px;
  border: 1px solid ${({ $active }) => ($active ? lightPalette.juhong[500] : 'rgba(78,89,104,0.16)')};
  background: ${({ $active }) => ($active ? lightPalette.juhong[700] : 'transparent')};
  color: ${({ $active }) => ($active ? '#ffffff' : meok[700])};
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  cursor: pointer;
  transition: background 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  font-family: inherit;

  &:hover { border-color: ${lightPalette.juhong[500]}; }

  [data-theme='dark'] & {
    color: ${({ $active }) => ($active ? '#ffffff' : meok[300])};
  }
`;


const BentoGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: auto;
  gap: 7px;
  align-items: stretch;

  ${mq.laptop} {
    grid-template-columns: 55fr 45fr;
  }

  ${mq.mobile} {
    grid-template-columns: 1fr;
  }
`;

const ThumbGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  grid-template-rows: 1fr 1fr;
  gap: 5px;
  height: 100%;
  min-height: 0;
`;








const KCultureSection = styled.section`
  & > div:first-child {
    margin-bottom: 14px;
  }
`;

const HeroSlot = styled.div`
  position: relative;
  border-radius: var(--radius-2xl);
  aspect-ratio: 4 / 5;

  @media (min-width: 640px) {
    aspect-ratio: 3 / 4;
  }

  @media (min-width: 900px) {
    aspect-ratio: 11 / 12;
  }
`;

const HeroCard = styled(motion.div)`
  position: absolute;
  inset: 0;
  border-radius: var(--radius-2xl);
  overflow: hidden;
  background: ${meok[200]};
  cursor: default;

  [data-theme='dark'] & { background: ${meok[800]}; }
`;

const HeroImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const HeroScrim = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.95) 0%,
    rgba(0, 0, 0, 0.6) 45%,
    rgba(0, 0, 0, 0.08) 80%
  );
`;

const HeroTopRow = styled.div`
  position: absolute;
  top: 16px;
  left: 16px;
  right: 16px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  z-index: 4;
`;

const MediaBadge = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 5px 12px;
  border-radius: 9999px;
  background: rgba(0, 0, 0, 0.55);
  backdrop-filter: blur(8px);
  color: #ffffff;
  font-size: ${typographyRole.label.fontSize};
  font-weight: 500;
  letter-spacing: -0.01em;
`;

const SaveBtn = styled.button<{ $saved: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: none;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(8px);
  color: ${({ $saved }) => ($saved ? '#ef4444' : '#ffffff')};
  cursor: pointer;
  transition: transform 0.18s ease, background 0.18s ease;

  &:hover { transform: scale(1.12); background: rgba(0,0,0,0.72); }
  &:active { transform: scale(0.9); }
`;

const HeroBody = styled.div`
  position: absolute;
  left: 18px;
  right: 18px;
  bottom: 18px;
  z-index: 4;
`;

const HeroWorkTitle = styled.p`
  font-family: var(--font-hanok);
  font-size: ${typographyRole.sectionTitle.fontSize};
  font-weight: ${typographyRole.sectionTitle.fontWeight};
  color: #ffffff;
  margin: 0 0 5px;
  line-height: ${typographyRole.sectionTitle.lineHeight};
  letter-spacing: ${typographyRole.sectionTitle.letterSpacing};
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const HeroNameRow = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 10px;
  color: rgba(255,255,255,0.78);
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
`;

const HeroSubtitle = styled.p`
  font-size: ${typographyRole.label.fontSize};
  line-height: 1.5;
  color: rgba(255,255,255,0.82);
  margin: 0 0 12px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
`;

const HeroTagRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  margin-bottom: 12px;
`;

const HeroTag = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 2px;
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 4px;
  background: rgba(255,255,255,0.14);
  color: rgba(255,255,255,0.9);
  font-weight: 500;
`;

const HeroSourceLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: rgba(255,255,255,0.6);
  text-decoration: none;
  transition: color 0.15s ease;
  max-width: 100%;

  span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
  }

  &:hover { color: #ffffff; }
`;


const ThumbCard = styled(motion.button)`
  position: relative;
  border-radius: 14px;
  overflow: hidden;
  border: none;
  cursor: pointer;
  padding: 0;
  background: ${meok[100]};
  min-height: 120px;
  height: 100%;
  width: 100%;
  display: block;

  [data-theme='dark'] & { background: ${meok[700]}; }

  &:hover .thumb-overlay { opacity: 1; }
`;

const ThumbImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1);

  ${ThumbCard}:hover & { transform: scale(1.06); }
`;

const ThumbScrim = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.1) 55%);
`;

const ThumbMeta = styled.div`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 10px 10px 10px;
`;

const ThumbWorkTitle = styled.p`
  font-family: var(--font-hanok);
  font-size: ${typographyRole.label.fontSize};
  font-weight: 700;
  color: #ffffff;
  margin: 0 0 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ThumbName = styled.p`
  font-size: 10.5px;
  color: rgba(255,255,255,0.7);
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const ThumbOverlay = styled.div`
  className: thumb-overlay;
  position: absolute;
  inset: 0;
  border: 2px solid ${lightPalette.juhong[400]};
  border-radius: inherit;
  opacity: 0;
  transition: opacity 0.18s ease;
`;

const ThumbIconBadge = styled.div`
  position: absolute;
  top: 8px;
  left: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(6px);
  color: #ffffff;
`;


const shimmerAnim = keyframes`
  0%   { background-position: -200% 0; }
  100% { background-position:  200% 0; }
`;

const SkeletonHero = styled.div`
  position: relative;
  border-radius: var(--radius-2xl);
  overflow: hidden;
  background: #f0f0ee;
  aspect-ratio: 3 / 4;
  padding: 16px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  box-sizing: border-box;

  [data-theme='dark'] & {
    background: #252422;
  }

  @media (min-width: 900px) {
    aspect-ratio: 11 / 12;
  }

  @media (max-width: 640px) {
    aspect-ratio: 4 / 5;
  }
`;

const SkeletonTopBadge = styled.div`
  width: 90px;
  height: 28px;
  border-radius: 9999px;
  background: linear-gradient(90deg, #e4e4e2 25%, #dcdcd9 50%, #e4e4e2 75%);
  background-size: 200% 100%;
  animation: ${shimmerAnim} 1.6s infinite ease-in-out;

  [data-theme='dark'] & {
    background: linear-gradient(90deg, #32302d 25%, #3d3a36 50%, #32302d 75%);
    background-size: 200% 100%;
  }
`;

const SkeletonBottomGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const SkeletonLine = styled.div<{ $w?: string; $h?: string }>`
  width: ${({ $w }) => $w || '100%'};
  height: ${({ $h }) => $h || '14px'};
  border-radius: 6px;
  background: linear-gradient(90deg, #e4e4e2 25%, #dcdcd9 50%, #e4e4e2 75%);
  background-size: 200% 100%;
  animation: ${shimmerAnim} 1.6s infinite ease-in-out;

  [data-theme='dark'] & {
    background: linear-gradient(90deg, #32302d 25%, #3d3a36 50%, #32302d 75%);
    background-size: 200% 100%;
  }
`;

const SkeletonThumb = styled.div`
  aspect-ratio: 1 / 1;
  border-radius: 14px;
  background: #f0f0ee;
  padding: 12px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  box-sizing: border-box;

  [data-theme='dark'] & {
    background: #252422;
  }
`;

const EmptyNote = styled.p`
  grid-column: 1 / -1;
  padding: 48px 0;
  text-align: center;
  font-size: ${typographyRole.bodySm.fontSize};
  color: ${meok[500]};
`;


const NavRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
`;

const NavBtnGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const NavBtn = styled.button<{ $disabled: boolean }>`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: none;
  background: ${({ $disabled }) => ($disabled ? 'transparent' : 'rgba(0,0,0,0.06)')};
  color: ${({ $disabled }) => ($disabled ? meok[400] : meok[700])};
  cursor: ${({ $disabled }) => ($disabled ? 'not-allowed' : 'pointer')};
  opacity: ${({ $disabled }) => ($disabled ? 0.35 : 1)};
  transition: all 0.15s ease;
  font-family: inherit;

  &:hover:not(:disabled) {
    background: rgba(0,0,0,0.1);
    color: ${meok[900]};
  }

  [data-theme='dark'] & {
    background: ${({ $disabled }) => ($disabled ? 'transparent' : 'rgba(255,255,255,0.08)')};
    color: ${({ $disabled }) => ($disabled ? meok[600] : meok[300])};

    &:hover:not(:disabled) {
      background: rgba(255,255,255,0.14);
      color: #ffffff;
    }
  }
`;

const NavCounter = styled.span`
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  color: ${meok[500]};
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;

  strong {
    color: ${meok[900]};
    [data-theme='dark'] & { color: ${meok[100]}; }
  }
`;

const ViewAllLink = styled.button`
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 500;
  color: ${lightPalette.juhong[500]};
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
  font-family: inherit;
  transition: color 0.15s ease;

  &:hover { color: ${lightPalette.juhong[700]}; }
`;


const MEDIA_FILTERS: { key: 'all' | ScreenHanokMediaType }[] = [
  { key: 'all' },
  { key: 'K_DRAMA' },
  { key: 'CINEMA' },
  { key: 'KPOP' },
];

export interface KCultureThemeFeedProps {
  onSelectPlace?: (item: ScreenHanokItem) => void;
}


export default function KCultureThemeFeed({ onSelectPlace }: KCultureThemeFeedProps) {
  const tKculture = useTranslations('hanok.kculture');
  const [activeFilter, setActiveFilter] = useState<'all' | ScreenHanokMediaType>('all');
  const { items, isLoading, isFirstLoad, toggleSave } = useKCultureThemes({
    mediaType: activeFilter === 'all' ? undefined : activeFilter,
  });

  const [heroIdx, setHeroIdx] = useState(0);

  const filterLabelMap: Record<string, string> = {
    all: tKculture('filterAll'),
    K_DRAMA: tKculture('filterDrama'),
    CINEMA: tKculture('filterCinema'),
    KPOP: tKculture('filterKpop'),
  };

  const handleFilter = (key: 'all' | ScreenHanokMediaType) => {
    setActiveFilter(key);
    setHeroIdx(0);
  };


  const navigate = (delta: -1 | 1) => {
    setHeroIdx((prev) => {
      const clampedPrev = Math.min(prev, Math.max(0, items.length - 1));
      const next = clampedPrev + delta;
      if (next < 0) return 0;
      if (next >= items.length) return items.length - 1;
      return next;
    });
  };

  const clampedIdx = items.length > 0 ? Math.min(heroIdx, items.length - 1) : 0;
  const hero = items[clampedIdx] ?? null;

  const thumbs = [
    ...items.slice(clampedIdx + 1),
    ...items.slice(0, clampedIdx),
  ].slice(0, 4);

  return (
    <KCultureSection aria-labelledby="screen-hanok-heading">
      <SectionHeader id="screen-hanok-heading" title={tKculture('sectionTitle')} />

      <FilterRow role="group" aria-label={tKculture('filterAriaLabel')}>
        {MEDIA_FILTERS.map(({ key }) => (
          <FilterChip
            key={key}
            type="button"
            $active={activeFilter === key}
            aria-pressed={activeFilter === key}
            onClick={() => handleFilter(key)}
          >
            {key !== 'all' && getMediaIcon(key, 13)}
            {filterLabelMap[key] ?? key}
          </FilterChip>
        ))}
      </FilterRow>

      {}
      {isFirstLoad && isLoading && (
        <BentoGrid>
          <SkeletonHero>
            <SkeletonTopBadge />
            <SkeletonBottomGroup>
              <SkeletonLine $w="70%" $h="22px" />
              <SkeletonLine $w="45%" $h="14px" />
              <SkeletonLine $w="90%" $h="13px" />
            </SkeletonBottomGroup>
          </SkeletonHero>
          <ThumbGrid>
            {[1, 2, 3, 4].map((i) => (
              <SkeletonThumb key={i}>
                <SkeletonLine $w="60%" $h="11px" />
              </SkeletonThumb>
            ))}
          </ThumbGrid>
        </BentoGrid>
      )}

      {}
      {!isLoading && items.length === 0 && (
        <EmptyNote>{tKculture('emptyCategory')}</EmptyNote>
      )}

      {}
      {!isFirstLoad && hero && (
        <LayoutGroup>
          <BentoGrid>
            {}
            <HeroSlot>
              <AnimatePresence mode="sync">
                <HeroCard
                  key={hero.placeId}
                  layoutId={`kculture-card-${hero.placeId}`}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] as [number,number,number,number] }}
                  onClick={() => onSelectPlace?.(hero)}
                  style={{ cursor: onSelectPlace ? 'pointer' : 'default' }}
                >
                  <HeroImage
                    src={hero.imageUrl ?? 'https://tong.visitkorea.or.kr/cms/resource/80/3095780_image2_1.jpg'}
                    alt={hero.name}
                    loading="lazy"
                  />
                  <HeroScrim />

                  <HeroTopRow>
                    <MediaBadge>
                      {getMediaIcon(hero.mediaType, 13)}
                      <span>{hero.categoryLabel}</span>
                    </MediaBadge>
                    <SaveBtn
                      type="button"
                      $saved={hero.savedByMe}
                      aria-label={hero.savedByMe ? tKculture('unsave') : tKculture('doSave')}
                      onClick={(e) => { e.stopPropagation(); toggleSave(hero.placeId); }}
                    >
                      <HugeiconsIcon icon={HeartIcon} size={16} fill={hero.savedByMe ? '#ef4444' : 'none'} strokeWidth={hero.savedByMe ? 0 : 2} />
                    </SaveBtn>
                  </HeroTopRow>

                  <HeroBody>
                    <HeroWorkTitle>{hero.workTitle}</HeroWorkTitle>
                    <HeroNameRow>
                      <HugeiconsIcon icon={MapPinIcon} size={12} strokeWidth={2} />
                      {hero.name} · {hero.region}
                    </HeroNameRow>
                    <HeroSubtitle>{hero.subtitle}</HeroSubtitle>
                    {hero.tags && hero.tags.length > 0 && (
                      <HeroTagRow>
                        {hero.tags.slice(0, 3).map((tag, i) => (
                          <HeroTag key={i}>
                            <HugeiconsIcon icon={HashtagIcon} size={10} />
                            {tag.replace(/^#/, '')}
                          </HeroTag>
                        ))}
                      </HeroTagRow>
                    )}
                    {hero.sourceUrl && (
                      <HeroSourceLink
                        href={hero.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <HugeiconsIcon icon={ExternalLinkIcon} size={11} />
                        <span>{hero.sourceTitle || tKculture('sourceView')}</span>
                      </HeroSourceLink>
                    )}
                  </HeroBody>
                </HeroCard>
              </AnimatePresence>
            </HeroSlot>

            {}
            <ThumbGrid>
              {thumbs.map((item, idx) => (
                <ThumbCard
                  key={item.placeId}
                  layoutId={`kculture-card-${item.placeId}`}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.32, delay: idx * 0.06, ease: [0.16, 1, 0.3, 1] as [number,number,number,number] }}
                  aria-label={`${item.workTitle} — ${item.name}`}
                  onClick={() => {
                    const clickedOrigIdx = items.findIndex((it) => it.placeId === item.placeId);
                    setHeroIdx(clickedOrigIdx);
                  }}
                >
                  <ThumbImage
                    src={item.imageUrl ?? 'https://tong.visitkorea.or.kr/cms/resource/80/3095780_image2_1.jpg'}
                    alt={item.name}
                    loading="lazy"
                  />
                  <ThumbScrim />
                  <ThumbIconBadge>{getMediaIcon(item.mediaType, 12)}</ThumbIconBadge>
                  <ThumbMeta>
                    <ThumbWorkTitle>{item.workTitle}</ThumbWorkTitle>
                    <ThumbName>{item.name}</ThumbName>
                  </ThumbMeta>
                  <ThumbOverlay className="thumb-overlay" />
                </ThumbCard>
              ))}

              {}
            </ThumbGrid>
          </BentoGrid>

          {}
          {items.length > 1 && (
            <NavRow>
              <NavBtnGroup>
                <NavBtn
                  type="button"
                  $disabled={clampedIdx === 0}
                  disabled={clampedIdx === 0}
                  aria-label={tKculture('prevItem')}
                  onClick={() => navigate(-1)}
                >
                  <HugeiconsIcon icon={ChevronLeftIcon} size={16} strokeWidth={2.5} />
                </NavBtn>
                <NavCounter>
                  <strong>{clampedIdx + 1}</strong> / {items.length}
                </NavCounter>
                <NavBtn
                  type="button"
                  $disabled={clampedIdx === items.length - 1}
                  disabled={clampedIdx === items.length - 1}
                  aria-label={tKculture('nextItem')}
                  onClick={() => navigate(1)}
                >
                  <HugeiconsIcon icon={ChevronRightIcon} size={16} strokeWidth={2.5} />
                </NavBtn>
              </NavBtnGroup>
              <ViewAllLink type="button" onClick={() => setHeroIdx(0)}>
                {tKculture('goToFirst')}
              </ViewAllLink>
            </NavRow>
          )}
        </LayoutGroup>
      )}
    </KCultureSection>
  );
}
