'use client';

import RailNavigation from '@/shared/components/RailNavigation';
import React, { useEffect, useRef, useState } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { containsHangul, localizeKoreanAddress, localizeKoreanPlaceName, localizeRegionLabel } from '@/shared/utils/romanizeKorean';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { HeartIcon, RotateCcwIcon, VolumeHighIcon } from '@hugeicons/core-free-icons';

import { useFreshItemIds } from '../presentation/hooks/useFreshItemIds';
import { useRouter } from '@/i18n/navigation';
import { useHomeJourney } from './useHomeJourney';
import { useCourseCategories, useCuratedCourses, useFestivals, useLatestReviews, usePopularRegions, usePopularSounds } from '../hooks/useHomeData';
import { soundEpisodeTitle } from '../services/hanokSounds';
import { selectHomeFeaturedCourses } from '../services/homeCourseSelection';
import { useAuthSessionStore, hasAuthenticatedUser, showLoginRequiredToast } from '@/features/auth/public/session';
import HomeReviewLetters from './HomeReviewLetters';
import { dailySelection, koreaDay } from '../services/dailySelection';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/public/player';
import { OniSearchEmpty } from '@/shared/components/OniSearchEmpty';
import SharedSectionHeading from '@/shared/components/SectionHeading';
import { palette, surface, ringShadow, fontSize } from '@/design-system/tokens';

import HomePersonalizedBlocks from './HomePersonalizedBlocks';
import HomeLivePresence from './HomeLivePresence';

import {
  POPULAR_SOUND_CARD_MIN_WIDTH,
  POPULAR_SOUND_DESKTOP_COLUMNS,
  POPULAR_SOUND_TABLET_COLUMNS,
} from './homePresentationContracts';

const FeedContainer = styled.div`
  width: min(calc(100% - 32px), 1140px);
  max-width: 1140px;
  margin: 0 auto;
  padding: 24px 0 80px;
  display: flex;
  flex-direction: column;
  gap: 120px;
  > section { scroll-margin-top: 88px; }

  @media (max-width: 1024px) {
    width: calc(100% - 32px);
    padding-bottom: 60px;
    gap: 74px;
  }

  @media (max-width: 640px) {
    width: calc(100% - 32px);
    gap: 52px;
  }
`;


const SectionHeader = styled(SharedSectionHeading)`
  margin-bottom: 24px;
`;


const CourseGrid = styled.div`
  position: relative;
`;

const CourseSkeletonGrid = styled.div`
  display: flex;
  gap: 20px;
  overflow: hidden;

  @media (max-width: 1024px) {
    gap: 16px;
  }

  @media (max-width: 640px) {
    gap: 14px;
  }
`;

const CourseRail = styled.div`
  display:flex; gap:20px; overflow-x:auto; scroll-snap-type:x mandatory;
  scrollbar-width:none; padding-block:4px;
  &::-webkit-scrollbar { display:none; }
  @media(max-width:640px){gap:14px;}
`;

const CourseCard = styled.button`
  flex:0 0 calc((100% - 40px) / 3); min-width:0; position:relative;
  scroll-snap-align:start; text-align:left; padding:0; border:0;
  background:none; cursor:pointer; color:#202224; align-self:flex-start;
  [data-theme='dark'] & {color:#faf8f4;}
  &:focus-visible {outline:3px solid #ec6927;outline-offset:-3px;}
  @media(max-width:1024px){flex-basis:calc((100% - 20px) / 2);}
  @media(max-width:640px){flex-basis:82%;}
`;

const NewBadge = styled.span`
  position: absolute;
  top: 10px;
  right: 10px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 9999px;
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #ffffff;
  background: #1562FF;
  box-shadow: var(--shadow-sm);
`;

const CourseImageWrap = styled.div`
  position:relative; width:100%; aspect-ratio:1.56; overflow:hidden;
  background:#91857324; border-radius: var(--radius-md);
  [data-cover=true] & {
    aspect-ratio: .94;
    &::after {content:'';position:absolute;inset:25% 0 0;background:linear-gradient(transparent,#100c07dc);}
  }
`;

const CourseImage = styled.img`
  position:absolute; inset:0; width:100%; height:100%; object-fit:cover;
  @media(hover:hover) and (prefers-reduced-motion:no-preference){
    transition:transform .45s ease;
    ${CourseCard}:hover & {transform:scale(1.025);}
  }
`;

const CourseImagePlaceholder = styled.div`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background: #e5e5e3;

  [data-theme='dark'] & {
    background: ${surface.dark.card};
  }
`;

type CourseImageLayerProps = {
  name: string;
  thumbnailUrl?: string | null;
  placeholderLabel?: string;
};

export function CourseImageLayer({ name, thumbnailUrl, placeholderLabel }: CourseImageLayerProps) {
  const imageUrl = thumbnailUrl?.trim();

  return (
    <>
      <CourseImagePlaceholder aria-label={placeholderLabel ?? `${name} 이미지 없음`} role="img" />
      {imageUrl && (
        <CourseImage
          src={imageUrl}
          alt={name}
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = 'none';
          }}
        />
      )}
    </>
  );
}

const CourseBody = styled.div`
  padding:16px 2px 0; position:relative; overflow-wrap:anywhere;
  h3 {color:inherit;margin:0 24px 6px 0;font:650 20px/1.36 var(--font-hanok,serif);letter-spacing:-.035em;}
  p {margin:0;font-size:15px;line-height:1.55;opacity:.77;}
  svg {position:absolute;right:2px;top:20px;}
  [data-cover=true] & {
    position:absolute;bottom:0;left:0;right:0;color:white;padding:22px;
    h3 {font-size:clamp(20px,2vw,26px);text-wrap:balance;}
    svg {right:20px;top:27px;}
    p {opacity:.92;}
  }
`;

const SoundGrid = styled.div`
  display: grid;
  grid-template-columns: ${POPULAR_SOUND_DESKTOP_COLUMNS};
  gap: 16px;
  padding: 6px 4px 12px;
  margin: -6px -4px -12px;

  @media (max-width: 1024px) {
    grid-template-columns: ${POPULAR_SOUND_TABLET_COLUMNS};
    gap: 14px;
  }

  @media (max-width: 640px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
`;

const SoundCard = styled(Link)`
  position: relative;
  min-width: ${POPULAR_SOUND_CARD_MIN_WIDTH};
  box-sizing: border-box;
  display: flex;
  align-items: center;
  gap: 16px;
  background: #ffffff;
  border-radius: 18px;
  padding: 16px 18px;
  border: none;
  box-shadow: ${ringShadow.light.card};
  text-decoration: none;
  transition: all 0.22s ease;

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    box-shadow: ${ringShadow.dark.card};
  }

  &:hover {
    transform: translateY(-2px);
    box-shadow: ${ringShadow.light.cardHoverGlow};

    [data-theme='dark'] & {
      box-shadow: ${ringShadow.dark.cardHoverGlow};
    }
  }
`;

const PlayIconWrap = styled.div`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: ${palette.juhong[50]};
  color: ${palette.juhong[500]};
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s ease;

  [data-theme='dark'] & {
    background: rgba(255, 85, 0, 0.15);
    color: ${palette.juhong[400]};
  }

  ${SoundCard}:hover & {
    background: ${palette.juhong[700]};
    color: #ffffff;
    transform: scale(1.08);
  }
`;

const SoundInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1;
`;

const SoundTitle = styled.h4`
  font-family: var(--font-hanok);
  font-size: ${fontSize.base};
  font-weight: 700;
  color: #191f28;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  [data-theme='dark'] & {
    color: #f8f9fa;
  }
`;

const SoundMeta = styled.span`
  font-size: ${fontSize.xs};
  color: #8b95a1;

  [data-theme='dark'] & {
    color: #a1a1aa;
  }
`;


const SoundSaveBtn = styled.button`
  flex-shrink: 0;
  background: none;
  border: none;
  padding: 4px;
  margin: -4px;
  cursor: pointer;
  color: #d1d5db;
  transition: color 0.15s ease;
  display: flex;
  align-items: center;

  &[data-saved='true'] {
    color: #ef4444;
  }

  &:hover {
    color: #ef4444;
  }

  [data-theme='dark'] & {
    color: #4b5563;

    &[data-saved='true'] {
      color: #ef4444;
    }
  }
`;


const SkeletonCard = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  background: #ffffff;
  border-radius: 18px;
  padding: 16px 18px;
  border: none;
  box-shadow: ${ringShadow.light.card};

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    box-shadow: ${ringShadow.dark.card};
  }
`;

const SkeletonPulse = styled.div`
  @keyframes sk-pulse {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }
  background: linear-gradient(90deg, #e5e5e3 25%, #d9d9d7 50%, #e5e5e3 75%);
  background-size: 200% 100%;
  animation: sk-pulse 1.5s infinite;

  [data-theme='dark'] & {
    background: linear-gradient(90deg, ${surface.dark.card} 25%, #262C38 50%, ${surface.dark.card} 75%);
    background-size: 200% 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
    background: #e5e5e3;

    [data-theme='dark'] & {
      background: ${surface.dark.card};
    }
  }
`;

const SkeletonCircle = styled(SkeletonPulse)`
  width: 44px;
  height: 44px;
  border-radius: 50%;
  flex-shrink: 0;
`;

const SkeletonLine = styled(SkeletonPulse)<{ $w?: string; $h?: string }>`
  height: ${({ $h }) => $h ?? '14px'};
  width: ${({ $w }) => $w ?? '100%'};
  border-radius: 6px;
`;

const CourseSkeletonCard = styled.div`
  display: flex;
  height: auto;
  box-sizing: border-box;
  min-width: 0;
  flex-direction: column;
  overflow: hidden;
  border-radius: var(--radius-xl);
  border: 1px solid #e5e5e3;
  background: #ffffff;
  box-shadow: ${ringShadow.light.card};
  flex: 0 0 25.3%;

  [data-theme='dark'] & {
    border-color: rgba(255, 255, 255, 0.08);
    background: ${surface.dark.surface};
    box-shadow: ${ringShadow.dark.card};
  }

  @media (max-width: 1024px) { flex-basis: 39.1%; }
  @media (max-width: 640px) { flex-basis: 68%; }
`;

const CourseSkeletonImage = styled(SkeletonPulse)`
  position: relative;
  height: 140px;
  width: 100%;

  @media (max-width: 640px) { height: 128px; }
`;

const CourseSkeletonBadge = styled(SkeletonPulse)`
  position: absolute;
  top: 14px;
  left: 14px;
  height: 25px;
  width: 105px;
  border-radius: 9999px;
`;

const CourseSkeletonBody = styled.div`
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  gap: 0;
  padding: 10px 17px 12px;

  & > div:first-child {
    margin-bottom: 4px;
  }

  @media (max-width: 640px) {
    padding: 9px 14px 10px;
  }
`;

const CourseSkeletonFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 5px;
  padding-top: 10px;
`;

const CourseSkeletonTags = styled.div`
  min-width: 0;
  flex: 1;
  display: flex;
  align-items: center;
  gap: 4px;
  overflow: hidden;

  ${SkeletonLine} {
    flex: 0 0 auto;
    border-radius: var(--radius-full);
  }
`;

const FeedState = styled.div<{ $compact?: boolean }>`
  grid-column: 1 / -1;
  min-height: ${({ $compact }) => ($compact ? '220px' : '280px')};
  display: flex;
  align-items: center;
  justify-content: center;
  padding: ${({ $compact }) => ($compact ? '12px 14px' : '24px 20px')};
  border: 1px dashed #d9d9d7;
  border-radius: var(--radius-xl);
  background: #f8f8f7;
  text-align: center;
  box-sizing: border-box;

  [data-theme='dark'] & {
    border-color: #4a453f;
    background: ${surface.dark.surface};
  }
`;

const RetryButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 0;
  border-radius: var(--radius-full);
  padding: 7px 12px;
  background: #ffffff;
  box-shadow: ${ringShadow.light.button};
  color: ${palette.juhong[600]};
  cursor: pointer;
  font-size: ${fontSize.xs};
  font-weight: 700;

  [data-theme='dark'] & {
    background: #312d28;
    box-shadow: ${ringShadow.dark.button};
    color: ${palette.juhong[400]};
  }
`;

function HomeFeedFailure({
  compact = true,
  unavailable = false,
  onRetry,
}: {
  compact?: boolean;
  unavailable?: boolean;
  onRetry: () => void;
}) {
  const t = useTranslations('home');
  return (
    <FeedState $compact={compact}>
      <OniSearchEmpty
        compact={compact}
        size="md"
        title={unavailable ? t('preparingTitle') : t('failedTitle')}
        description={
          unavailable
            ? t('preparingDescription')
            : t('failedDescription')
        }
        action={
          <RetryButton type="button" onClick={onRetry}>
            <HugeiconsIcon icon={RotateCcwIcon} size={13} />
            {t('retry')}
          </RetryButton>
        }
      />
    </FeedState>
  );
}


const RegionGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 12px;
  padding: 6px 4px 10px;
  margin: -6px -4px -10px;

  @media (max-width: 960px) {
    grid-template-columns: repeat(3, 1fr);
  }

  @media (max-width: 540px) {
    grid-template-columns: repeat(2, 1fr);
  }
`;

const RegionCard = styled.button`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 18px 12px;
  background: #ffffff;
  border-radius: var(--radius-lg);
  border: none;
  cursor: pointer;
  box-shadow: ${ringShadow.light.button};
  transition: all 0.2s ease;
  text-align: center;
  gap: 6px;

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    box-shadow: ${ringShadow.dark.button};
  }

  &:hover {
    transform: translateY(-2px);
    background: ${palette.juhong[50]};
    box-shadow: ${ringShadow.light.buttonHoverGlow};

    [data-theme='dark'] & {
      background: rgba(255, 85, 0, 0.12);
      box-shadow: ${ringShadow.dark.buttonHoverGlow};
    }
  }

  &:active {
    transform: scale(0.97);
  }
`;

const RegionName = styled.span`
  font-family: var(--font-hanok);
  font-size: ${fontSize.base};
  font-weight: 700;
  color: #191f28;

  [data-theme='dark'] & {
    color: #f8f9fa;
  }

  ${RegionCard}:hover & {
    color: ${palette.juhong[600]};

    [data-theme='dark'] & {
      color: ${palette.juhong[400]};
    }
  }
`;

const RegionSub = styled.span`
  font-size: 11px;
  color: #8b95a1;

  [data-theme='dark'] & {
    color: #71717a;
  }
`;

const ReviewGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
  padding: 6px 4px 10px;
  margin: -6px -4px -10px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 12px;
  }
`;

const FestivalScroller = styled.div`
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding-inline: 4px;
  scrollbar-width: none;
  padding: 6px 4px 14px;
  margin: -6px -4px -14px;

  &::-webkit-scrollbar { display: none; }
`;

const FestivalCard = styled(Link)`
  flex: 0 0 clamp(232px, 24vw, 272px);
  scroll-snap-align: start;
  text-decoration: none;
  color: #242424;
  min-width: 0;

  [data-theme='dark'] & { color: #f8f9fa; }
  &:focus-visible { outline: 2px solid currentColor; outline-offset: 3px; }
  @media (hover:hover) and (prefers-reduced-motion:no-preference) {
    &:hover img { transform: scale(1.025); }
    &:hover svg { transform: translate(2px, -2px); }
  }
`;

const FestivalThumb = styled.div`
  width: 100%;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: 10px;
  background: #e5e5e3;
  [data-theme='dark'] & { background: ${surface.dark.card}; }
`;

const FestivalImg = styled.img`
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
`;

const FestivalBody = styled.div`
  padding: 13px 1px 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
`;

const FestivalTitle = styled.h4`
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 10px;
  font-size: 18px;
  font-weight: 700;
  color: inherit;
  line-height: 1.4;
  letter-spacing: -0.035em;
  margin: 0;
  word-break: keep-all;
  overflow-wrap: anywhere;
  svg { flex: none; transition: transform .2s ease; }
`;

const FestivalAddr = styled.span`
  font-size: 14px;
  line-height: 1.5;
  color: #555d66;
  [data-theme='dark'] & { color: #b0bac7; }
`;

const FestivalSkeletonCard = styled.div`
  flex: none;
  width: 260px;
  scroll-snap-align: start;
  border-radius: 18px;
  background: #ffffff;
  overflow: hidden;
  box-shadow: ${ringShadow.light.card};

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    box-shadow: ${ringShadow.dark.card};
  }

  @media (max-width: 640px) {
    width: 220px;
  }
`;

const FestivalSkeletonThumb = styled(SkeletonPulse)`
  width: 100%;
  height: 140px;

  @media (max-width: 640px) {
    height: 120px;
  }
`;

const CategoryFilterRow = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  scrollbar-width: none;
  margin-bottom: 20px;
  padding: 2px 1px;

  &::-webkit-scrollbar { display: none; }
`;

const CategoryChip = styled.button<{ $active: boolean }>`
  flex:none; height:44px; padding:0 6px; cursor:pointer;
  background:none; border:0; border-bottom:2px solid ${p => p.$active ? 'currentColor' : 'transparent'};
  color:${p => p.$active ? '#ae410c' : '#505760'}; font:inherit; font-size:15px;
  font-weight:${p => p.$active ? 700 : 500};
  [data-theme='dark'] & {color:${p => p.$active ? '#ffa676' : '#c2c7cf'};}
  &:hover {border-color:currentColor;}
`;

const CourseHeading = styled.div`
  display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;
  margin-bottom:14px;
  [role=group] {display:flex;gap:16px;}
  button {border:0;background:none;padding:0;cursor:pointer;min-height:44px;
    font-size:14px;color:#535960;display:flex;align-items:center;gap:6px;}
  [data-theme=dark] & button {color:#b8bec7;}
  && button[aria-pressed=true] {color:#af420f;font-weight:700;}
  [data-theme=dark] && button[aria-pressed=true] {color:#ffa676;}
  @media(max-width:640px){gap:4px;margin-bottom:0;}
`;

export default function JourneyDiscoveryFeed() {
  return (
    <FeedContainer>
      <HomePersonalizedBlocks />
      <HomeLivePresence />
      <CourseSection />
      <SoundSection />
      <FestivalSection />
      <ReviewSection />
      <PopularRegionSection />
    </FeedContainer>
  );
}

function CourseSection() {
  const t = useTranslations('home');
  const locale = useLocale();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const { data: courseCategories } = useCourseCategories();
  const categoryFilters = courseCategories.filter((c) => c.filterable);
  const { data: courses, loading: coursesLoading, failed: coursesFailed, unavailable: coursesUnavailable, retry: retryCourses } = useCuratedCourses(selectedCategory);
  const featuredCourses = React.useMemo(() => selectHomeFeaturedCourses(courses).slice(0, 9), [courses]);
  const freshCourseIds = useFreshItemIds('home-courses', featuredCourses.map((c) => c.placeId));
  const courseViewportRef = useRef<HTMLDivElement>(null);
  const [cover, setCover] = useState(false);
  useEffect(() => {
    try { setCover(localStorage.getItem('onmaru:course-view') === 'cover'); } catch { /* Storage disabled */ }
  }, []);
  useEffect(() => { courseViewportRef.current?.scrollTo({ left: 0 }); }, [selectedCategory]);

  const renderCourseCard = (course: (typeof featuredCourses)[number], key: string) => (
    <CourseCard
      key={key}
      data-course-card data-cover={cover} type="button"
      onClick={() => router.push(`/discover/places/${encodeURIComponent(course.placeId)}`)}
    >
      <CourseImageWrap>
        <CourseImageLayer name={course.name} thumbnailUrl={course.thumbnailUrl} placeholderLabel={t('imageUnavailable', {name: course.name})} />
        {freshCourseIds.has(course.placeId) && <NewBadge>NEW</NewBadge>}
      </CourseImageWrap>
      <CourseBody>
        <h3>{course.name}</h3>
        <p>
          {locale !== 'ko'
            ? (course.summary && !containsHangul(course.summary)
                ? course.summary
                : localizeRegionLabel(course.regionName, locale))
            : (course.summary || course.regionName)}
        </p>
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M4 16 16 4M5 4h11v11"/></svg>
      </CourseBody>
    </CourseCard>
  );

  return (
    <section id="courses">
      <CourseHeading>
        <SharedSectionHeading title={t('weeklyCoursesTitle')} />
        <div role="group" aria-label={t('courseViewModeLabel')}>
          {[false,true].map(value => <button type="button" key={String(value)} aria-pressed={cover === value}
            onClick={() => {
              setCover(value);
              try { localStorage.setItem('onmaru:course-view', value ? 'cover' : 'album'); } catch { /* Session only */ }
            }}>
            <svg aria-hidden="true" width="17" height="17" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5">
              <rect x="2" y="2" width="14" height={value ? 14 : 10} rx="1.5"/>
              <path d={value ? 'M5 12h7' : 'M2 16h11'}/>
            </svg>
            {value ? t('viewCover') : t('viewAlbum')}
          </button>)}
        </div>
      </CourseHeading>

      <RailNavigation label={t('categoryFilterLabel')} compact>
        <CategoryFilterRow data-rail-viewport role="group" aria-label={t('categoryFilterLabel')}>
          <CategoryChip
            type="button"
            aria-pressed={selectedCategory === undefined}
            $active={selectedCategory === undefined}
            onClick={() => { setSelectedCategory(undefined); }}
          >
            {t('categoryAll')}
          </CategoryChip>
          {categoryFilters.map((cat) => (
            <CategoryChip
              key={cat.code}
              type="button"
              $active={selectedCategory === cat.code}
              aria-pressed={selectedCategory === cat.code}
              onClick={() => { setSelectedCategory(selectedCategory === cat.code ? undefined : cat.code); }}
            >
              {t.has(`categories.${cat.code}`) ? t(`categories.${cat.code}`) : cat.label}
            </CategoryChip>
          ))}
        </CategoryFilterRow>
      </RailNavigation>

      <CourseGrid>
        {coursesLoading
          ? <CourseSkeletonGrid>
              {Array.from({ length: 4 }).map((_, index) => (
                <CourseSkeletonCard key={index} aria-hidden="true">
                  <CourseSkeletonImage>
                    <CourseSkeletonBadge />
                  </CourseSkeletonImage>
                  <CourseSkeletonBody>
                    <SkeletonLine $w="68%" $h="20px" />
                    <SkeletonLine $w="100%" $h="20px" />
                    <SkeletonLine $w="88%" $h="20px" />
                    <CourseSkeletonFooter>
                      <CourseSkeletonTags>
                        <SkeletonLine $w="58px" $h="20px" />
                        <SkeletonLine $w="46px" $h="20px" />
                        <SkeletonLine $w="48px" $h="20px" />
                      </CourseSkeletonTags>
                      <SkeletonLine $w="27%" $h="18px" />
                    </CourseSkeletonFooter>
                  </CourseSkeletonBody>
                </CourseSkeletonCard>
              ))}
            </CourseSkeletonGrid>
          : coursesFailed ? (
            <HomeFeedFailure unavailable={coursesUnavailable} onRetry={retryCourses} />
          ) : !featuredCourses.length ? (
            <FeedState>
              <span>{t('emptyCategory')}</span>
              {selectedCategory && <RetryButton type="button" onClick={() => setSelectedCategory(undefined)}>{t('seeAll')}</RetryButton>}
            </FeedState>
          ) : (
            <RailNavigation label={t('weeklyCoursesTitle')}>
              <CourseRail data-rail-viewport ref={courseViewportRef}>
                {featuredCourses.map(course => renderCourseCard(course, course.placeId))}
              </CourseRail>
            </RailNavigation>
          )}
      </CourseGrid>
    </section>
  );
}

function SoundSection() {
  const t = useTranslations('home');
  const { data: popularSounds, loading: soundsLoading, failed: soundsFailed, unavailable: soundsUnavailable, retry: retrySounds } = usePopularSounds();
  const userId = useAuthSessionStore(s => s.user?.id);
  const saved = useSorimaruAudioStore(s => s.savedStories);
  const hydrate = useSorimaruAudioStore(s => s.hydrateSavedStories);
  const toggle = useSorimaruAudioStore(s => s.toggleSavedStory);
  const status = useSorimaruAudioStore(s => s.soundStatus);
  useEffect(() => { if (userId) void hydrate(); }, [userId, hydrate]);

  const soundLocale = useLocale();
  const uniqueSounds = popularSounds;
  const ranked = uniqueSounds.some(sound => (sound.score ?? 0) > 0);
  if (!soundsLoading && !soundsFailed && !uniqueSounds.length) return null;
  return (
    <section>
      <SectionHeader
        title={ranked ? t('soundRankedTitle') : t('soundTitle')}
        subtitle={ranked ? t('soundRankedSubtitle') : t('soundSubtitle')}
      />

      <SoundGrid>
        {soundsLoading
          ? Array.from({ length: 3 }).map((_, i) => (
            <SkeletonCard key={i} aria-hidden="true">
              <SkeletonCircle />
              <SoundInfo>
                <SkeletonLine $w="70%" $h="16px" />
                <SkeletonLine $w="50%" $h="12px" />
              </SoundInfo>
            </SkeletonCard>
          ))
        : soundsFailed ? (
            <HomeFeedFailure compact unavailable={soundsUnavailable} onRetry={retrySounds} />
          ) : uniqueSounds.map((sound) => {
            const story = sound.story;
            const storyId = story?.storyId ?? sound.storyId;
            const title = soundEpisodeTitle(sound, soundLocale);
            const location = localizeRegionLabel(story?.region?.name ?? sound.locationName ?? '', soundLocale);
            const seconds = story?.durationSeconds;
            const duration = seconds && seconds > 0
              ? `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
              : sound.formattedDuration || sound.playTime;
            const isSaved = saved.some(item => item.storyId === storyId);
            const playCount = sound.playCount;
            const meta = [location, duration, playCount != null && playCount > 0 ? t('playCount', {count: playCount}) : undefined].filter(Boolean).join(' · ');
            return (
            <SoundCard key={storyId} href={`/sorimaru?stid=${encodeURIComponent(storyId)}`}>
              <PlayIconWrap>
                <HugeiconsIcon icon={VolumeHighIcon} size={20} />
              </PlayIconWrap>
              <SoundInfo>
                <SoundTitle>{title}</SoundTitle>
                <SoundMeta>{meta}</SoundMeta>
              </SoundInfo>
              <SoundSaveBtn
                type="button"
                data-saved={isSaved}
                disabled={!!userId && (status === 'idle' || status === 'loading')}
                aria-label={status === 'error' ? t('retrySaved') : isSaved ? t('unsave') : t('save')}
                aria-pressed={isSaved}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  if (!hasAuthenticatedUser()) { showLoginRequiredToast(); return; }
                  if (status === 'error') { void hydrate(); return; }
                  toggle({
                    storyId, title, audioTitle: title, category: '소리 이야기',
                    region: { regionCode: '', name: location ?? '', level: '', parentRegionCode: null },
                    coordinates: null, durationSeconds: seconds ?? 0, imageUrl: null,
                    linkedPlaceId: null, contentTags: [], savedByMe: isSaved,
                  });
                }}
              >
                <HugeiconsIcon icon={HeartIcon} size={16} fill={isSaved ? '#ef4444' : 'none'} strokeWidth={isSaved ? 0 : 2} />
              </SoundSaveBtn>
            </SoundCard>
          );
        })}
      </SoundGrid>
    </section>
  );
}

function FestivalSection() {
  const t = useTranslations('home');
  const locale = useLocale();
  const { data: festivals, loading: festivalsLoading, failed: festivalsFailed, unavailable: festivalsUnavailable, retry: retryFestivals } = useFestivals();
  if (!festivalsLoading && !festivalsFailed && !festivals.length) return null;
  return (
    <section id="festivals">
      <SectionHeader
        title={t('festivalTitle')}
        subtitle={t('festivalSubtitle')}
      />

      {festivalsFailed ? (
        <HomeFeedFailure compact unavailable={festivalsUnavailable} onRetry={retryFestivals} />
      ) : (
        <RailNavigation label={t('festivalTitle')} imageAligned>
          <FestivalScroller data-rail-viewport>
            {festivalsLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <FestivalSkeletonCard key={i} aria-hidden="true">
                    <FestivalSkeletonThumb />
                    <FestivalBody>
                      <SkeletonLine $w="72%" $h="22px" />
                      <SkeletonLine $w="50%" $h="18px" />
                    </FestivalBody>
                  </FestivalSkeletonCard>
                ))
              : [...festivals].sort((a, b) => Number(!!b.image) - Number(!!a.image)).slice(0, 12).map((item) => {
                  const displayName = localizeKoreanPlaceName(item.name, locale);
                  return (
                  <FestivalCard prefetch={false} key={item.id} href={`/map?lat=${item.lat}&lng=${item.lng}&level=5&cat=festival`}>
                    <FestivalThumb>
                      {item.image && (
                        <FestivalImg
                          src={item.image}
                          alt={displayName}
                          loading="lazy"
                          onError={(e) => { e.currentTarget.style.display = 'none'; }}
                        />
                      )}
                    </FestivalThumb>
                    <FestivalBody>
                      <FestivalTitle>
                        {displayName}
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <path d="M3 13 13 3M4 3h9v9" stroke="currentColor" strokeWidth="1.5" />
                        </svg>
                      </FestivalTitle>
                      {item.addr && (() => {
                        const shortAddr = item.addr.trim().split(/\s+/).slice(0, 2).join(' ');
                        const localizedShort = locale !== 'ko' && containsHangul(shortAddr)
                          ? localizeKoreanAddress(shortAddr, locale)
                          : shortAddr;
                        const localizedFull = locale !== 'ko' && containsHangul(item.addr)
                          ? localizeKoreanAddress(item.addr, locale)
                          : item.addr;
                        return <FestivalAddr title={localizedFull}>{localizedShort}</FestivalAddr>;
                      })()}
                    </FestivalBody>
                  </FestivalCard>
                  );
                })}
          </FestivalScroller>
        </RailNavigation>
      )}
    </section>
  );
}

function ReviewSection() {
  const [day, setDay] = useState(0);
  useEffect(() => {
    const update = () => setDay(koreaDay(Date.now()));
    update();
    const timer = window.setInterval(update, 60000);
    return () => window.clearInterval(timer);
  }, []);
  const { data: latestReviews, loading: reviewsLoading, failed: reviewsFailed, unavailable: reviewsUnavailable, retry: retryReviews } = useLatestReviews();
  const reviews = React.useMemo(
    () => dailySelection(latestReviews.filter(r => r.text.trim().length >= 10), r => r.placeId || r.id, day, 30),
    [latestReviews, day],
  );
  if (!reviewsLoading && !reviewsFailed && !reviews.length) return null;
  return (
    <section id="reviews" style={{ scrollMarginTop: 88 }}>
      {reviewsLoading ? (
        <ReviewGrid aria-busy="true">
          {[0, 1].map(key => <SkeletonCard key={key}><SkeletonLine $w="100%" $h="240px" /></SkeletonCard>)}
        </ReviewGrid>
      ) : reviewsFailed ? (
        <HomeFeedFailure compact unavailable={reviewsUnavailable} onRetry={retryReviews} />
      ) : (
        <HomeReviewLetters reviews={reviews} />
      )}
    </section>
  );
}

function PopularRegionSection() {
  const t = useTranslations('home');
  const locale = useLocale();
  const { openJourney, isNavigating, isAuthLoading } = useHomeJourney();
  const { data: popularRegions, loading: regionsLoading, failed: regionsFailed, unavailable: regionsUnavailable, retry: retryRegions } = usePopularRegions();
  if (!popularRegions.some((r) => r.reviewCount > 0)) return null;
  return (
    <section>
      <SectionHeader
        title={t('regionTitle')}
        subtitle={t('regionSubtitle')}
      />

      <RegionGrid>
        {regionsLoading
          ? Array.from({ length: 6 }).map((_, index) => (
              <SkeletonCard key={index} aria-hidden="true">
                <SkeletonLine $w="54%" $h="16px" />
                <SkeletonLine $w="70%" $h="12px" />
              </SkeletonCard>
            ))
          : regionsFailed ? (
            <HomeFeedFailure compact unavailable={regionsUnavailable} onRetry={retryRegions} />
          )
          : popularRegions.map((region) => {
        const displayRegion = locale !== 'ko'
          ? localizeRegionLabel(region.region.name, locale)
          : region.region.name;
        return (
        <RegionCard key={region.region.regionCode} type="button" disabled={isAuthLoading || isNavigating}
          onClick={() => openJourney(t('planRegion',{region: displayRegion}))}>
          <RegionName>{displayRegion}</RegionName>
          <RegionSub>{t('reviewCount', {count: region.reviewCount})}</RegionSub>
        </RegionCard>
        );
      })}
    </RegionGrid>
  </section>
  );
}
