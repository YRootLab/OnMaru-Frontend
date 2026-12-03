'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowLeft01Icon, ArrowRight01Icon, HeartIcon, RotateCcwIcon, SparklesIcon, VolumeHighIcon } from '@hugeicons/core-free-icons';

import { useRouter } from '@/i18n/navigation';
import { useJourneyStore } from '../store/useJourneyStore';
import { useCourseCategories, useCuratedCourses, useFestivals, useLatestReviews, usePopularRegions, usePopularSounds } from '../hooks/useHomeData';
import { selectHomeFeaturedCourses } from '../services/homeCourseSelection';
import { hasAuthenticatedUser, showLoginRequiredToast } from '@/features/auth/privateState';
import { OniAvatar } from '@/features/profile/OniAvatar';
import { formatRelativeTime } from '@/features/map/utils/formatters';
import { saveOdiiStory, unsaveOdiiStory } from '@/features/sorimaru-audio/api/odiiEngagementApi';
import { OniSearchEmpty } from '@/shared/components/OniSearchEmpty';
import SharedSectionHeading from '@/shared/components/SectionHeading';
import { palette, surface, ringShadow, fontSize } from '@/design-system/tokens';
import { HomeCourseTagList } from './HomeCourseTagList';
import HomePersonalizedBlocks from './HomePersonalizedBlocks';
import HomeLivePresence from './HomeLivePresence';
import { useFreshItemIds } from '../presentation/hooks/useFreshItemIds';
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

const CourseStage = styled.div<{ $showLeading: boolean; $showTrailing: boolean }>`
  position: relative;

  &::before,
  &::after {
    position: absolute;
    top: 0;
    bottom: 14px;
    z-index: 10;
    width: 50%;
    pointer-events: none;
    content: '';
  }

  &::before {
    left: -4px;
    width: calc(3.5% + 4px);
    opacity: ${({ $showLeading }) => ($showLeading ? 1 : 0)};
    transition: opacity 0.2s ease;
    background: linear-gradient(90deg, #ffffff 0%, rgba(255, 255, 255, 0.72) 22%, rgba(255, 255, 255, 0) 100%);
  }

  &::after {
    right: -4px;
    width: calc(3.5% + 4px);
    opacity: ${({ $showTrailing }) => ($showTrailing ? 1 : 0)};
    transition: opacity 0.2s ease;
    background: linear-gradient(270deg, #ffffff 0%, rgba(255, 255, 255, 0.72) 22%, rgba(255, 255, 255, 0) 100%);
  }

  [data-theme='dark'] &::before {
    background: linear-gradient(90deg, ${surface.dark.surface} 0%, rgba(23, 30, 43, 0.72) 22%, rgba(23, 30, 43, 0) 100%);
  }

  [data-theme='dark'] &::after {
    background: linear-gradient(270deg, ${surface.dark.surface} 0%, rgba(23, 30, 43, 0.72) 22%, rgba(23, 30, 43, 0) 100%);
  }
`;

const CourseViewport = styled.div`
  position: relative;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  padding: 6px 4px 14px;
  margin: -6px -4px -14px;

  &::-webkit-scrollbar {
    display: none;
  }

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
  display: flex;
  gap: 20px;
  width: 100%;
  padding-right: 38px;
  box-sizing: content-box;

  @media (max-width: 1024px) {
    gap: 16px;
  }

  @media (max-width: 640px) {
    gap: 14px;
  }
`;

const CourseArrow = styled.button`
  position: absolute;
  z-index: 30;
  top: 50%;
  width: 38px;
  height: 38px;
  border: 1px solid rgba(25, 31, 40, 0.1);
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.94);
  color: #191f28;
  box-shadow: 0 4px 10px rgba(25, 31, 40, 0.08);
  cursor: pointer;
  top: calc(50% - 4px);
  transform: translate(-50%, -50%);

  &:disabled {
    opacity: 0.3;
    cursor: default;
  }

  &[data-direction='prev'] {
    left: 0;
  }

  &[data-direction='next'] {
    right: 0;
    transform: translate(50%, -50%);
  }

  [data-theme='dark'] & {
    border-color: rgba(255, 255, 255, 0.12);
    background: rgba(23, 30, 43, 0.94);
    color: #f8f9fa;
  }

  @media (max-width: 640px) {
    width: 34px;
    height: 34px;

    &[data-direction='prev'] {
      left: 0;
    }

    &[data-direction='next'] {
      right: 0;
    }
  }
`;

const CourseIndicators = styled.div`
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 18px;
`;

const CourseIndicator = styled.button<{ $active: boolean }>`
  width: ${({ $active }) => ($active ? '22px' : '7px')};
  height: 7px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: ${({ $active }) => ($active ? palette.juhong[500] : '#d9d9d7')};
  cursor: pointer;
  transition: width 0.2s ease, background-color 0.2s ease;

  [data-theme='dark'] & {
    background: ${({ $active }) => ($active ? palette.juhong[400] : '#4b4741')};
  }
`;

const CourseCard = styled.button`
  text-align: left;
  display: flex;
  height: auto;
  flex: 0 0 25.3%;
  flex-direction: column;
  background: #ffffff;
  border-radius: 20px;
  overflow: hidden;
  border: none;
  cursor: pointer;
  box-shadow: ${ringShadow.light.card};
  transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
    box-shadow: ${ringShadow.dark.card};
  }

  &:hover {
    transform: none;
    box-shadow: ${ringShadow.light.card};

    [data-theme='dark'] & {
      box-shadow: ${ringShadow.dark.card};
    }
  }

  &:active {
    transform: translateY(-1px);
  }

  @media (max-width: 1024px) {
    flex-basis: 39.1%;
  }

  @media (max-width: 640px) {
    flex-basis: 68%;
    height: auto;
  }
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
  font-weight: 800;
  letter-spacing: 0.02em;
  color: #ffffff;
  background: #1562FF;
  box-shadow: 0 1px 5px rgba(21, 98, 255, 0.4);
`;

const CourseImageWrap = styled.div`
  position: relative;
  width: 100%;
  height: 140px;
  overflow: hidden;
  background: #f2f4f6;

  [data-theme='dark'] & {
    background: ${surface.dark.app};
  }

  @media (max-width: 640px) {
    height: 128px;
  }
`;

const CourseImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;

  ${CourseCard}:hover & {
    transform: scale(1.05);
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
};

export function CourseImageLayer({ name, thumbnailUrl }: CourseImageLayerProps) {
  const imageUrl = thumbnailUrl?.trim();

  return (
    <>
      <CourseImagePlaceholder aria-label={`${name} 이미지 없음`} role="img" />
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
  padding: 10px 17px 12px;
  display: flex;
  flex-direction: column;
  flex: 0 0 auto;

  @media (max-width: 640px) {
    padding: 9px 14px 10px;
  }
`;

const CourseTitle = styled.h3`
  font-family: var(--font-hanok);
  font-size: ${fontSize.base};
  font-weight: 600;
  color: #191f28;
  margin: 0 0 4px;
  line-height: 1.4;

  [data-theme='dark'] & {
    color: #f8f9fa;
  }

  @media (max-width: 640px) {
    font-size: 16.5px;
  }
`;

const CourseDesc = styled.p`
  font-size: 13px;
  color: #4e5968;
  line-height: 1.55;
  min-height: calc(2 * 1.55em);
  margin: 0 0 8px;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;

  [data-theme='dark'] & {
    color: #a1a1aa;
  }

  @media (max-width: 640px) {
    font-size: 13.5px;
    min-height: calc(2 * 1.55em);
    margin-bottom: 6px;
  }
`;

const CourseFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 5px;
`;

const ExploreText = styled.span`
  display: inline-flex;
  width: 76px;
  flex: 0 0 76px;
  align-items: center;
  gap: 4px;
  font-size: ${fontSize.xs};
  font-weight: 700;
  white-space: nowrap;
  color: ${palette.juhong[500]};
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
    background: ${palette.juhong[500]};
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
  border-radius: 20px;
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
    border-radius: 999px;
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
  border-radius: 20px;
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
  border-radius: 999px;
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
  return (
    <FeedState $compact={compact}>
      <OniSearchEmpty
        compact={compact}
        size="md"
        title={unavailable ? '새로운 여정을 준비하고 있어요' : '추천 여정을 불러오지 못했어요'}
        description={
          unavailable
            ? '잠시 후 다시 찾아와 주세요.'
            : '네트워크 연결 상태를 확인하고 다시 시도해 주세요.'
        }
        action={
          <RetryButton type="button" onClick={onRetry}>
            <HugeiconsIcon icon={RotateCcwIcon} size={13} />
            다시 시도하기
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
  border-radius: 16px;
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

const ReviewCard = styled(Link)`
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 18px 20px;
  background: #ffffff;
  border-radius: 18px;
  border: none;
  text-decoration: none;
  box-shadow: ${ringShadow.light.card};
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

const ReviewCardHeader = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

const ReviewAuthorInfo = styled.div`
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
`;

const ReviewAuthorName = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: #191f28;

  [data-theme='dark'] & {
    color: #f8f9fa;
  }
`;

const ReviewPlaceName = styled.span`
  font-size: 12px;
  color: #8b95a1;

  [data-theme='dark'] & {
    color: #71717a;
  }
`;

const ReviewText = styled.p`
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: #333d4b;
  display: -webkit-box;
  overflow: hidden;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;

  [data-theme='dark'] & {
    color: #d4d4d8;
  }
`;

const ReviewFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 2px;
`;

const ReviewMeta = styled.span`
  font-size: 12px;
  color: #8b95a1;

  [data-theme='dark'] & {
    color: #71717a;
  }
`;

const ReviewLikes = styled.span`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12px;
  color: #8b95a1;

  [data-theme='dark'] & {
    color: #71717a;
  }
`;

const ReviewMoodBadge = styled.span<{ $mood: '북적' | '한적' }>`
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 600;
  background: ${({ $mood }) =>
    $mood === '북적' ? 'rgba(232, 90, 24, 0.1)' : 'rgba(36, 152, 120, 0.1)'};
  color: ${({ $mood }) =>
    $mood === '북적' ? '#c2410c' : '#0d9488'};

  [data-theme='dark'] & {
    background: ${({ $mood }) =>
      $mood === '북적' ? 'rgba(232, 90, 24, 0.2)' : 'rgba(36, 152, 120, 0.2)'};
    color: ${({ $mood }) =>
      $mood === '북적' ? '#fb923c' : '#5eead4'};
  }
`;

const FooterStat = styled.p`
  text-align: center;
  font-size: 13px;
  color: #8b95a1;
  margin: 0;
  padding-top: 8px;

  strong {
    font-weight: 700;
    color: ${palette.juhong[500]};
  }

  [data-theme='dark'] & {
    color: #71717a;

    strong {
      color: ${palette.juhong[400]};
    }
  }
`;

const FestivalScroller = styled.div`
  display: flex;
  gap: 16px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  padding: 6px 4px 14px;
  margin: -6px -4px -14px;

  &::-webkit-scrollbar { display: none; }
`;

const FestivalCard = styled(Link)`
  flex: none;
  width: 260px;
  scroll-snap-align: start;
  border-radius: 18px;
  background: #ffffff;
  overflow: hidden;
  text-decoration: none;
  box-shadow: ${ringShadow.light.card};
  transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);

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

  @media (max-width: 640px) {
    width: 220px;
  }
`;

const FestivalThumb = styled.div`
  position: relative;
  width: 100%;
  height: 140px;
  overflow: hidden;
  background: #e5e5e3;

  [data-theme='dark'] & {
    background: ${surface.dark.card};
  }

  @media (max-width: 640px) {
    height: 120px;
  }
`;

const FestivalImg = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.4s ease;

  ${FestivalCard}:hover & {
    transform: scale(1.05);
  }
`;

const FestivalBadge = styled.span`
  position: absolute;
  top: 10px;
  left: 10px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 9px;
  border-radius: 9999px;
  font-size: 11px;
  font-weight: 700;
  color: #ffffff;
  background: ${palette.juhong[500]};
  box-shadow: 0 1px 4px rgba(232, 90, 24, 0.3);
`;

const FestivalBody = styled.div`
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const FestivalTitle = styled.h4`
  font-family: var(--font-hanok);
  font-size: ${fontSize.base};
  line-height: 22px;
  font-weight: 600;
  color: #191f28;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  [data-theme='dark'] & {
    color: #f8f9fa;
  }
`;

const FestivalAddr = styled.span`
  font-size: 12px;
  line-height: 18px;
  color: #8b95a1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

  [data-theme='dark'] & {
    color: #71717a;
  }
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
  flex-shrink: 0;
  height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1.5px solid ${({ $active }) => ($active ? palette.juhong[500] : 'rgba(25, 31, 40, 0.12)')};
  background: ${({ $active }) => ($active ? palette.juhong[500] : '#ffffff')};
  color: ${({ $active }) => ($active ? '#ffffff' : '#4e5968')};
  font-family: inherit;
  font-size: 13px;
  font-weight: ${({ $active }) => ($active ? 700 : 500)};
  cursor: pointer;
  transition: all 0.15s ease;

  [data-theme='dark'] & {
    border-color: ${({ $active }) => ($active ? palette.juhong[400] : 'rgba(255, 255, 255, 0.14)')};
    background: ${({ $active }) => ($active ? palette.juhong[500] : '${surface.dark.surface}')};
    color: ${({ $active }) => ($active ? '#ffffff' : '#a1a1aa')};
  }
`;

export default function JourneyDiscoveryFeed() {
  const router = useRouter();
  const setQuery = useJourneyStore((s) => s.setQuery);
  const submitSearch = useJourneyStore((s) => s.submitSearch);
  const [selectedCategory, setSelectedCategory] = useState<string | undefined>(undefined);
  const { data: courseCategories } = useCourseCategories();
  const categoryLabels = Object.fromEntries(courseCategories.map((c) => [c.code, c.label]));
  const categoryFilters = courseCategories.filter((c) => c.filterable);
  const { data: courses, loading: coursesLoading, failed: coursesFailed, unavailable: coursesUnavailable, retry: retryCourses } = useCuratedCourses(selectedCategory);
  const { data: popularSounds, loading: soundsLoading, failed: soundsFailed, unavailable: soundsUnavailable, retry: retrySounds } = usePopularSounds();
  const { data: popularRegions, loading: regionsLoading, failed: regionsFailed, unavailable: regionsUnavailable, retry: retryRegions, totalReviewCount } = usePopularRegions();
  const { data: latestReviews, loading: reviewsLoading, failed: reviewsFailed, unavailable: reviewsUnavailable, retry: retryReviews } = useLatestReviews();
  const { data: festivals, loading: festivalsLoading, failed: festivalsFailed, unavailable: festivalsUnavailable, retry: retryFestivals } = useFestivals();
  const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});

  const handleToggleSave = (e: React.MouseEvent, storyId: string, currentlySaved: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    if (!hasAuthenticatedUser()) { showLoginRequiredToast(); return; }
    setSavedOverrides((prev) => ({ ...prev, [storyId]: !currentlySaved }));
    const api = currentlySaved ? unsaveOdiiStory : saveOdiiStory;
    api(storyId).catch(() => setSavedOverrides((prev) => ({ ...prev, [storyId]: currentlySaved })));
  };
  const featuredCourses = selectHomeFeaturedCourses(courses);
  const freshCourseIds = useFreshItemIds('home-courses', featuredCourses.map((c) => c.placeId));
  const freshFestivalIds = useFreshItemIds('home-festivals', festivals.slice(0, 12).map((f) => f.id));
  const courseViewportRef = useRef<HTMLDivElement>(null);
  const [visibleCourseCount, setVisibleCourseCount] = useState(3);
  const [activeCourseIndex, setActiveCourseIndex] = useState(0);
  const [courseEdges, setCourseEdges] = useState({ atStart: true, atEnd: false });

  useEffect(() => {
    courseViewportRef.current?.scrollTo({ left: 0, behavior: 'auto' });
    setActiveCourseIndex(0);
  }, [selectedCategory]);

  const handleSelectCourse = (query: string) => {
    setQuery(query);
    submitSearch(query);
  };

  useEffect(() => {
    const updateVisibleCourseCount = () => {
      setVisibleCourseCount(window.innerWidth <= 640 ? 1 : window.innerWidth <= 1024 ? 2 : 3);
    };
    updateVisibleCourseCount();
    window.addEventListener('resize', updateVisibleCourseCount);
    return () => window.removeEventListener('resize', updateVisibleCourseCount);
  }, []);

  const maxCourseIndex = Math.max(0, featuredCourses.length - visibleCourseCount);
  const currentCourseIndex = Math.min(activeCourseIndex, maxCourseIndex);

  useEffect(() => {
    const viewport = courseViewportRef.current;
    if (!viewport) return;

    const updateActiveCourseIndex = () => {
      const firstCard = viewport.querySelector<HTMLElement>('[data-course-card]');
      const secondCard = viewport.querySelector<HTMLElement>('[data-course-card]:nth-child(2)');
      const step = firstCard && secondCard ? secondCard.offsetLeft - firstCard.offsetLeft : firstCard?.offsetWidth ?? 0;
      if (step > 0) {
        setActiveCourseIndex(Math.min(maxCourseIndex, Math.round(viewport.scrollLeft / step)));
      }
      const maxScrollLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
      setCourseEdges({
        atStart: viewport.scrollLeft <= 2,
        atEnd: maxScrollLeft - viewport.scrollLeft <= 2,
      });
    };

    updateActiveCourseIndex();
    viewport.addEventListener('scroll', updateActiveCourseIndex, { passive: true });
    return () => viewport.removeEventListener('scroll', updateActiveCourseIndex);
  }, [maxCourseIndex]);

  const [isCourseHovered, setIsCourseHovered] = useState(false);

  useEffect(() => {
    if (coursesLoading || coursesFailed || maxCourseIndex <= 0 || isCourseHovered) return;

    const timer = window.setInterval(() => {
      setActiveCourseIndex((prev) => {
        const next = prev >= maxCourseIndex ? 0 : prev + 1;
        const viewport = courseViewportRef.current;
        const firstCard = viewport?.querySelector<HTMLElement>('[data-course-card]');
        const secondCard = viewport?.querySelector<HTMLElement>('[data-course-card]:nth-child(2)');
        const step = firstCard && secondCard ? secondCard.offsetLeft - firstCard.offsetLeft : firstCard?.offsetWidth ?? 0;
        const targetLeft = next >= maxCourseIndex
          ? Math.max(0, (viewport?.scrollWidth ?? 0) - (viewport?.clientWidth ?? 0))
          : step * next;
        viewport?.scrollTo({ left: targetLeft, behavior: 'smooth' });
        return next;
      });
    }, 4500);

    return () => window.clearInterval(timer);
  }, [coursesLoading, coursesFailed, maxCourseIndex, isCourseHovered]);

  const moveCourseCarousel = (index: number) => {
    const nextIndex = Math.max(0, Math.min(index, maxCourseIndex));
    const viewport = courseViewportRef.current;
    const firstCard = viewport?.querySelector<HTMLElement>('[data-course-card]');
    const secondCard = viewport?.querySelector<HTMLElement>('[data-course-card]:nth-child(2)');
    const step = firstCard && secondCard ? secondCard.offsetLeft - firstCard.offsetLeft : firstCard?.offsetWidth ?? 0;

    setActiveCourseIndex(nextIndex);
    const targetLeft = nextIndex >= maxCourseIndex
      ? Math.max(0, (viewport?.scrollWidth ?? 0) - (viewport?.clientWidth ?? 0))
      : step * nextIndex;
    viewport?.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  const renderCourseCard = (course: (typeof featuredCourses)[number], key: string) => (
    <CourseCard
      key={key}
      data-course-card
      onClick={() => router.push(`/discover/places/${encodeURIComponent(course.placeId)}`)}
    >
      <CourseImageWrap>
        <CourseImageLayer name={course.name} thumbnailUrl={course.thumbnailUrl} />
        {freshCourseIds.has(course.placeId) && <NewBadge>NEW</NewBadge>}
      </CourseImageWrap>
      <CourseBody>
        <CourseTitle>{course.name}</CourseTitle>
        <CourseDesc>{course.summary}</CourseDesc>
        <CourseFooter>
          <HomeCourseTagList
            category={course.category}
            tags={course.tags}
            savedByMe={course.savedByMe}
            labels={categoryLabels}
          />
          <ExploreText>
            <span>자세히 보기</span>
            <HugeiconsIcon icon={ArrowRight01Icon} size={12} />
          </ExploreText>
        </CourseFooter>
      </CourseBody>
    </CourseCard>
  );

  return (
    <FeedContainer>
      <HomePersonalizedBlocks />
      <HomeLivePresence />
      {}
      <section>
        <SectionHeader
          title="이번 주 추천 코스"
          subtitle="정취와 소리가 머무는 장소를 둘러보세요."
        />

        <CategoryFilterRow role="group" aria-label="카테고리 필터">
          <CategoryChip
            type="button"
            $active={selectedCategory === undefined}
            onClick={() => { setSelectedCategory(undefined); setActiveCourseIndex(0); }}
          >
            전체
          </CategoryChip>
          {categoryFilters.map((cat) => (
            <CategoryChip
              key={cat.code}
              type="button"
              $active={selectedCategory === cat.code}
              aria-pressed={selectedCategory === cat.code}
              onClick={() => { setSelectedCategory(selectedCategory === cat.code ? undefined : cat.code); setActiveCourseIndex(0); }}
            >
              {cat.label}
            </CategoryChip>
          ))}
        </CategoryFilterRow>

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
            ) : (
              <>
                <CourseStage
                  $showLeading={!courseEdges.atStart}
                  $showTrailing={!courseEdges.atEnd}
                  onMouseEnter={() => setIsCourseHovered(true)}
                  onMouseLeave={() => setIsCourseHovered(false)}
                  onFocus={() => setIsCourseHovered(true)}
                  onBlur={() => setIsCourseHovered(false)}
                >
                  <CourseArrow
                    type="button"
                    data-direction="prev"
                    aria-label="이전 추천 코스"
                    disabled={currentCourseIndex === 0}
                    onClick={() => moveCourseCarousel(currentCourseIndex - 1)}
                  >
                    <HugeiconsIcon icon={ArrowLeft01Icon} size={17} aria-hidden="true" />
                  </CourseArrow>
                  <CourseViewport ref={courseViewportRef}>
                  <CourseRail>
                    {featuredCourses.map((course) => renderCourseCard(course, course.placeId))}
                  </CourseRail>
                  </CourseViewport>
                  <CourseArrow
                    type="button"
                    data-direction="next"
                    aria-label="다음 추천 코스"
                    disabled={currentCourseIndex >= maxCourseIndex}
                    onClick={() => moveCourseCarousel(currentCourseIndex + 1)}
                  >
                    <HugeiconsIcon icon={ArrowRight01Icon} size={17} aria-hidden="true" />
                  </CourseArrow>
                </CourseStage>
                {featuredCourses.length > visibleCourseCount && (
                  <CourseIndicators aria-label="추천 코스 위치">
                    {Array.from({ length: maxCourseIndex + 1 }, (_, index) => (
                      <CourseIndicator
                        key={index}
                        type="button"
                        $active={currentCourseIndex === index}
                        aria-label={`${index + 1}번째 추천 코스 보기`}
                        aria-current={currentCourseIndex === index ? 'true' : undefined}
                        onClick={() => moveCourseCarousel(index)}
                      />
                    ))}
                  </CourseIndicators>
                )}
              </>
            )}
        </CourseGrid>
      </section>

      {(() => {
        const uniqueSounds = [...new Map(popularSounds.map((s) => [s.story?.storyId ?? s.storyId, s])).values()];
        if (!soundsLoading && !soundsFailed && uniqueSounds.length < 3) return null;
        return (
          <section>
            <SectionHeader
              title="지금 인기 있는 한옥 소리"
              subtitle="처마 밑 빗소리와 대청마루 풍경소리를 들어보세요."
            />

            <SoundGrid>
              {soundsLoading
                ? Array.from({ length: 7 }).map((_, i) => (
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
                  const title = story?.title ?? sound.audioTitle ?? sound.title;
                  const location = story?.region?.name ?? sound.locationName;
                  const duration = story?.durationSeconds ? `${Math.floor(story.durationSeconds / 60)}분` : sound.formattedDuration || sound.playTime;
                  const rawSaved = story?.savedByMe ?? sound.savedByMe ?? false;
                  const isSaved = storyId in savedOverrides ? savedOverrides[storyId] : rawSaved;
                  const playCount = sound.playCount;
                  const meta = [location, duration, playCount != null ? `재생 ${playCount.toLocaleString()}` : undefined].filter(Boolean).join(' · ');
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
                      aria-label={isSaved ? '찜 해제' : '찜하기'}
                      onClick={(e) => handleToggleSave(e, storyId, isSaved)}
                    >
                      <HugeiconsIcon icon={HeartIcon} size={16} fill={isSaved ? '#ef4444' : 'none'} strokeWidth={isSaved ? 0 : 2} />
                    </SoundSaveBtn>
                  </SoundCard>
                );
              })}
            </SoundGrid>
          </section>
        );
      })()}

      {(festivalsLoading || festivalsFailed || festivals.length > 0) && (
        <section>
          <SectionHeader
            title="진행 중인 축제·기획전"
            subtitle="전통과 문화가 어우러진 특별한 행사를 만나보세요."
          />

          {festivalsFailed ? (
            <HomeFeedFailure compact unavailable={festivalsUnavailable} onRetry={retryFestivals} />
          ) : (
            <FestivalScroller>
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
                : festivals.slice(0, 12).map((item) => (
                    <FestivalCard key={item.id} href={`/map?lat=${item.lat}&lng=${item.lng}&level=5&cat=festival`}>
                      <FestivalThumb>
                        {item.image && (
                          <FestivalImg
                            src={item.image}
                            alt={item.name}
                            loading="lazy"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                        )}
                        <FestivalBadge>
                          <HugeiconsIcon icon={SparklesIcon} size={10} />
                          축제·기획전
                        </FestivalBadge>
                        {freshFestivalIds.has(item.id) && <NewBadge>NEW</NewBadge>}
                      </FestivalThumb>
                      <FestivalBody>
                        <FestivalTitle title={item.name}>{item.name}</FestivalTitle>
                        <FestivalAddr>{item.addr || '전통 한옥 명소'}</FestivalAddr>
                      </FestivalBody>
                    </FestivalCard>
                  ))}
            </FestivalScroller>
          )}
        </section>
      )}

      {}
      <section>
        <SectionHeader
          title="최근 방문 후기"
          subtitle="여행자들이 남긴 생생한 후기를 만나보세요."
        />

        <ReviewGrid>
          {reviewsLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <SkeletonCard key={i} aria-hidden="true" style={{ flexDirection: 'column', gap: 10, padding: '18px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <SkeletonCircle style={{ width: 32, height: 32 }} />
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <SkeletonLine $w="50%" $h="13px" />
                      <SkeletonLine $w="35%" $h="11px" />
                    </div>
                  </div>
                  <SkeletonLine $w="100%" $h="14px" />
                  <SkeletonLine $w="80%" $h="14px" />
                </SkeletonCard>
              ))
            : reviewsFailed ? (
                <HomeFeedFailure compact unavailable={reviewsUnavailable} onRetry={retryReviews} />
              )
            : latestReviews.map((review) => (
                <ReviewCard key={review.id} href={`/map?lat=${review.lat}&lng=${review.lng}&level=6`}>
                  <ReviewCardHeader>
                    <OniAvatar
                      characterId={review.author?.characterId}
                      backgroundId={review.author?.backgroundId}
                      size={32}
                    />
                    <ReviewAuthorInfo>
                      <ReviewAuthorName>{review.author?.displayName ?? '익명 여행자'}</ReviewAuthorName>
                      <ReviewPlaceName>{review.placeName}</ReviewPlaceName>
                    </ReviewAuthorInfo>
                    {review.mood && <ReviewMoodBadge $mood={review.mood}>{review.mood === '북적' ? '북적' : '한적'}</ReviewMoodBadge>}
                  </ReviewCardHeader>
                  <ReviewText>{review.text}</ReviewText>
                  <ReviewFooter>
                    <ReviewMeta>{formatRelativeTime(review.createdAt)}</ReviewMeta>
                    {review.likeCount > 0 && (
                      <ReviewLikes>
                        <HugeiconsIcon icon={HeartIcon} size={12} />
                        {review.likeCount}
                      </ReviewLikes>
                    )}
                  </ReviewFooter>
                </ReviewCard>
              ))}
        </ReviewGrid>
      </section>

      {popularRegions.some((r) => r.reviewCount > 0) && (
        <section>
          <SectionHeader
            title="인기 지역"
            subtitle="방문 후기가 많이 쌓인 지역을 둘러보세요."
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
              : popularRegions.map((region) => (
            <RegionCard key={region.region.regionCode} onClick={() => handleSelectCourse(region.region.name)}>
              <RegionName>{region.region.name}</RegionName>
              <RegionSub>후기 {region.reviewCount}개</RegionSub>
            </RegionCard>
          ))}
        </RegionGrid>
      </section>
      )}

      {totalReviewCount > 0 && (
        <FooterStat>
          지금까지 <strong>{totalReviewCount.toLocaleString()}</strong>건의 여행 온기가 쌓이고 있어요
        </FooterStat>
      )}
    </FeedContainer>
  );
}
