'use client';

import { useLocale } from 'next-intl';
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { motion } from 'framer-motion';
import gsap from 'gsap';
import { HugeiconsIcon } from '@hugeicons/react';
import { ChevronLeftIcon, ChevronRightIcon } from '@hugeicons/core-free-icons';
import { type SorimaruStorySummary, SORIMARU_THEME_CATEGORIES } from '@/features/sorimaru-audio';
import {
  editorialRailCardViewModel,
  SorimaruRequestErrorState,
} from '@/features/sorimaru-audio/public/explore';
import { SORIMARU_RAIL_VISIBLE_BUFFER, getVisibleRailPositions } from './sorimaruEditorialRailModel';
import { palette, meok, surface, typographyRole } from '@/design-system/tokens';
import { OniSearchEmpty } from '@/shared/components/OniSearchEmpty/OniSearchEmpty';

interface SorimaruEditorialRailProps {
  stories: SorimaruStorySummary[];
  loadTheme?: (code: string) => Promise<SorimaruStorySummary[]>;
  storySets?: Record<string, SorimaruStorySummary[]>;
  isActive?: boolean;
  isLoading?: boolean;
  error?: Error | null;
  onRetry?: () => void;
  onSelectStory: (story: SorimaruStorySummary, intent: 'play') => void;
}

const FALLBACK_IMAGE_SETS = {
  hanok: [
    '/images/hanok/hanok-main.png',
    '/images/hanok/hanok-exterior.png',
    '/images/hanok/hanok-interior.png',
  ],
  market: [
    '/images/hanok/maru-detail.png',
    '/images/hanok/hanok-porch.png',
    '/images/hanok/giwa-detail.png',
  ],
  village: [
    '/images/hanok/hanok-exterior.png',
    '/images/hanok/hanok-porch.png',
    '/images/hanok/changho-detail.png',
  ],
  palace: [
    '/images/hanok/giwa-detail.png',
    '/images/hanok/hanok-main.png',
    '/images/hanok/hanok-interior.png',
  ],
  nature: [
    '/images/hanok/hanok-porch.png',
    '/images/hanok/hanok-interior.png',
    '/images/hanok/maru-detail.png',
  ],
  sound: [
    '/images/hanok/changho-detail.png',
    '/images/hanok/giwa-detail.png',
    '/images/hanok/hanok-main.png',
  ],
  default: [
    '/images/hanok/hanok-main.png',
    '/images/hanok/hanok-exterior.png',
    '/images/hanok/hanok-interior.png',
  ],
};

const getFallbackImageSet = (story: SorimaruStorySummary) => {
  const category = `${story.category} ${story.title} ${story.region.name}`;
  if (category.includes('한옥') || category.includes('고택')) return FALLBACK_IMAGE_SETS.hanok;
  if (category.includes('시장') || category.includes('장터')) return FALLBACK_IMAGE_SETS.market;
  if (category.includes('마을') || category.includes('골목')) return FALLBACK_IMAGE_SETS.village;
  if (category.includes('궁') || category.includes('역사')) return FALLBACK_IMAGE_SETS.palace;
  if (category.includes('자연') || category.includes('길')) return FALLBACK_IMAGE_SETS.nature;
  if (category.includes('소리') || category.includes('문화')) return FALLBACK_IMAGE_SETS.sound;
  return FALLBACK_IMAGE_SETS.default;
};

const fallbackImageFor = (story: SorimaruStorySummary) => {
  const imageSet = getFallbackImageSet(story);
  const seed = Array.from(story.storyId || story.title).reduce((total, char) => total + char.charCodeAt(0), 0);
  return imageSet[seed % imageSet.length];
};

const isTrustedSorimaruImage = (imageUrl: string) => {
  try {
    const parsed = new URL(imageUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }
    const hostname = parsed.hostname.toLowerCase();
    const isBlockedHost =
      hostname === 'unsplash.com' ||
      hostname.endsWith('.unsplash.com') ||
      hostname === 'pixabay.com' ||
      hostname.endsWith('.pixabay.com');
    return !isBlockedHost;
  } catch {
    return false;
  }
};

const CardMotionButton = styled(motion.button, { shouldForwardProp: prop => prop !== "$isActive" })<{ $isActive: boolean }>`
  position: relative;
  height: 280px;
  width: 175px;
  flex-shrink: 0;
  user-select: none;
  overflow: visible;
  border-radius: 0;
  isolation: isolate;
  background-color: transparent;
  text-align: left;
  outline: none;
  border: none;
  cursor: pointer;
  z-index: ${({ $isActive }) => ($isActive ? 20 : 10)};
  filter: ${({ $isActive }) => ($isActive ? 'none' : 'grayscale(0.12)')};
  transition: filter 0.3s ease;

  [data-theme='dark'] & {
    background-color: transparent;
    box-shadow: none;
  }

  &:hover {
    filter: grayscale(0);
  }

  @media (min-width: 640px) {
    height: 340px;
    width: 220px;
  }
  @media (min-width: 1024px) {
    height: 380px;
    width: 250px;
  }
`;

const CardSurface = styled.div<{ $isActive: boolean }>`
  position: absolute;
  inset: 0;
  overflow: hidden;
  border-radius: 1.25rem;
  background-color: transparent;
  box-shadow: ${({ $isActive }) =>
    $isActive ? '0 12px 28px rgba(0, 0, 0, 0.12)' : '0 4px 14px rgba(0, 0, 0, 0.04)'};
  transition: box-shadow 0.3s ease;

  [data-theme='dark'] & {
    background-color: ${surface.dark.card};
    box-shadow: ${({ $isActive }) =>
      $isActive ? '0 14px 32px rgba(0, 0, 0, 0.45)' : '0 4px 14px rgba(0, 0, 0, 0.25)'};
  }
`;

const CardEdgeMask = styled.div`
  display: none;

  [data-theme='dark'] & {
    position: absolute;
    inset: -1px;
    z-index: 30;
    display: block;
    box-sizing: border-box;
    border: 3px solid ${surface.dark.app};
    border-radius: 21px;
    pointer-events: none;
  }
`;

const CardImageLayer = styled(motion.div)`
  position: absolute;
  inset: 0;
`;

const skeletonShimmer = keyframes`
  0% { background-position: 200% 0; }
  100% { background-position: -200% 0; }
`;

const SkeletonSurface = styled.div`
  background: linear-gradient(100deg, #e5e5e3 20%, #f5f5f4 42%, #e5e5e3 64%);
  background-size: 200% 100%;
  animation: ${skeletonShimmer} 1.8s ease-in-out infinite;

  [data-theme='dark'] & {
    background: linear-gradient(100deg, #30302e 20%, #454542 42%, #30302e 64%);
    background-size: 200% 100%;
  }

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const SkeletonImage = styled(SkeletonSurface)`
  position: absolute;
  inset: 0;
`;

const SkeletonBottomPanel = styled.div<{ $isActive: boolean }>`
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  box-sizing: border-box;
  width: 100%;
  padding: 0.875rem 1rem;
  background: ${({ $isActive }) => ($isActive ? '#f5f5f4' : '#f8f8f7')};

  [data-theme='dark'] & {
    background: ${surface.dark.surface};
  }

  @media (min-width: 640px) {
    padding: 1rem 1.15rem 1.15rem;
  }
`;

const SkeletonLine = styled(SkeletonSurface)<{ $width: string; $height: string; $marginTop?: string }>`
  width: ${({ $width }) => $width};
  height: ${({ $height }) => $height};
  margin-top: ${({ $marginTop = '0' }) => $marginTop};
  border-radius: 0.25rem;
`;

const SkeletonTitleLines = styled.div`
  display: grid;
  gap: 0.25rem;
  margin-top: 4px;
`;

interface EditorialRailSkeletonCardProps {
  offset: number;
}

const EditorialRailSkeletonCard = React.memo<EditorialRailSkeletonCardProps>(
  function EditorialRailSkeletonCard({ offset }) {
    const distance = Math.abs(offset);
    const isActive = offset === 0;
    const isVisible = distance <= SORIMARU_RAIL_VISIBLE_BUFFER;
    const tilt = isActive
      ? 0
      : offset < 0
      ? Math.abs(offset) % 2 === 1
        ? 1.6
        : -1.6
      : offset % 2 === 1
      ? -1.6
      : 1.6;
    const lift = isActive
      ? 0
      : offset < 0
      ? Math.abs(offset) % 2 === 1
        ? -6
        : 6
      : offset % 2 === 1
      ? 6
      : -6;

    return (
      <CardMotionButton
        type="button"
        disabled
        data-testid="sorimaru-editorial-skeleton-card"
        aria-hidden="true"
        initial={false}
        animate={{
          opacity: isVisible ? 1 : 0,
          y: lift,
          rotate: tilt,
          scale: isActive ? 1 : distance === 1 ? 0.92 : 0.84,
        }}
        transition={{ duration: 0 }}
        $isActive={isActive}
      >
        <CardSurface $isActive={isActive}>
          <SkeletonImage />
          <SkeletonBottomPanel $isActive={isActive}>
            <SkeletonLine $width="4.75rem" $height="0.7rem" />
            <SkeletonTitleLines>
              <SkeletonLine $width="94%" $height="1rem" $marginTop="0" />
              <SkeletonLine $width="70%" $height="1rem" $marginTop="0" />
            </SkeletonTitleLines>
            <SkeletonLine $width="58%" $height="0.8rem" $marginTop="0.25rem" />
            {isActive && <SkeletonLine $width="4.25rem" $height="0.8rem" $marginTop="0.5rem" />}
          </SkeletonBottomPanel>
        </CardSurface>
        <CardEdgeMask />
      </CardMotionButton>
    );
  },
);

const CardBottomPanel = styled.div<{ $isActive: boolean }>`
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  box-sizing: border-box;
  width: 100%;
  padding: 0.875rem 1rem;
  color: ${meok[900]};
  backdrop-filter: blur(24px);

  background-color: ${({ $isActive }) =>
    $isActive ? 'rgba(255, 248, 245, 0.88)' : 'rgba(255, 255, 255, 0.72)'};

  [data-theme='dark'] & {
    color: ${meok[100]};
    background-color: ${surface.dark.card};
    backdrop-filter: none;
    border: 0 solid ${surface.dark.card};
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }

  @media (min-width: 640px) {
    padding: 1rem 1.15rem 1.15rem;
  }
`;

const CarouselStageWrapper = styled.div`
  position: relative;
  isolation: isolate;
  margin-top: 0;
  width: 100%;
  height: 380px;
  overflow: hidden;
  background-color: transparent;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
  border-radius: 1.25rem;
  transition: background-color 0.3s ease;

  @media (min-width: 640px) {
    height: 430px;
  }
  @media (min-width: 1024px) {
    height: 460px;
  }

  [data-theme='dark'] & {
    background-color: transparent;
  }
`;

const NavSideButton = styled.button<{ $side: 'left' | 'right' }>`
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 40;
  display: flex;
  width: 3.5rem;
  cursor: pointer;
  align-items: center;
  border: none;
  transition: opacity 0.2s ease;

  @media (min-width: 640px) {
    width: 4.5rem;
  }

  @media (min-width: 1024px) {
    width: 5.5rem;
  }

  ${({ $side }) =>
    $side === 'left'
      ? `
        left: 0;
        justify-content: flex-start;
        padding-left: 0.5rem;
        background: transparent;

        @media (min-width: 640px) {
          padding-left: 0.75rem;
        }
      `
      : `
        right: 0;
        justify-content: flex-end;
        padding-right: 0.5rem;
        background: transparent;

        @media (min-width: 640px) {
          padding-right: 0.75rem;
        }
      `}

  [data-theme='dark'] & {
    background: transparent;
  }

  &:active:not(:disabled) {
    opacity: 0.8;
  }

  &:disabled {
    cursor: default;
    opacity: 0;
    pointer-events: none;
  }

  span.icon-box {
    display: flex;
    height: 2.75rem;
    width: 2.25rem;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(255, 255, 255, 0.72);
    border-radius: 0.75rem;
    background-color: rgba(248, 248, 247, 0.8);
    color: ${meok[900]};
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition: color 0.2s ease;

    [data-theme='dark'] & {
      border-color: rgba(255, 255, 255, 0.08);
      background-color: rgba(45, 45, 43, 0.86);
      color: ${meok[200]};
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
    }
  }

  &:hover:not(:disabled) span.icon-box {
    color: ${palette.juhong[500]};

    [data-theme='dark'] & {
      color: ${palette.juhong[400]};
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    span.icon-box {
      transition: none;
    }
  }
`;

const CategoryTabButton = styled.button<{ $isSelected: boolean }>`
  user-select: none;
  white-space: nowrap;
  font-size: 0.75rem;
  transition: color 0.3s ease;
  background: none;
  border: none;
  cursor: pointer;
  font-weight: ${({ $isSelected }) => ($isSelected ? 600 : 400)};
  color: ${({ $isSelected }) => ($isSelected ? palette.juhong[500] : meok[700])};

  [data-theme='dark'] & {
    color: ${({ $isSelected }) => ($isSelected ? palette.juhong[400] : meok[400])};

    &:hover {
      color: ${({ $isSelected }) => ($isSelected ? palette.juhong[400] : meok[200])};
    }
  }
`;

interface EditorialRailCardProps {
  story: SorimaruStorySummary;
  position: number;
  offset: number;
  trackTransitionEnabled: boolean;
  onInteractRef: React.MutableRefObject<(position: number) => void>;
}

const EditorialRailCard = React.memo<EditorialRailCardProps>(
  function EditorialRailCard({ story, position, offset, trackTransitionEnabled, onInteractRef }) {
    const copy = editorialRailCardViewModel(story);
    const distance = Math.abs(offset);
    const isVisible = distance <= SORIMARU_RAIL_VISIBLE_BUFFER;
    const isActive = offset === 0;
    const initialImageSrc = story.imageUrl || fallbackImageFor(story);
    const tilt = isActive
      ? 0
      : offset < 0
      ? Math.abs(offset) % 2 === 1
        ? 1.6
        : -1.6
      : offset % 2 === 1
      ? -1.6
      : 1.6;
    const lift = isActive
      ? 0
      : offset < 0
      ? Math.abs(offset) % 2 === 1
        ? -6
        : 6
      : offset % 2 === 1
      ? 6
      : -6;

    return (
      <CardMotionButton
        type="button"
        data-testid="sorimaru-editorial-card"
        data-story-id={story.storyId}
        animate={{
          opacity: isVisible ? 1 : 0,
          y: lift,
          rotate: tilt,
          scale: isActive ? 1 : distance === 1 ? 0.92 : 0.84,
        }}
        transition={{ duration: trackTransitionEnabled && isVisible ? 0.42 : 0, ease: [0.16, 1, 0.3, 1] }}
        onClick={() => onInteractRef.current(position)}
        $isActive={isActive}
        draggable={false}
        onMouseDown={(event) => event.preventDefault()}
        aria-label={`${copy.title}${isActive ? ' 현재 선택됨' : ''}`}
      >
        <CardSurface $isActive={isActive}>
          <CardImageLayer
            animate={{ opacity: isActive ? 1 : 0.54 }}
            transition={{ duration: trackTransitionEnabled && isVisible ? 0.42 : 0, ease: [0.16, 1, 0.3, 1] }}
          >
            <img
              src={initialImageSrc}
              alt=""
              draggable={false}
              loading={distance <= 1 ? 'eager' : 'lazy'}
              fetchPriority={isVisible && isActive ? 'high' : 'auto'}
              decoding="async"
              style={{ height: '100%', width: '100%', objectFit: 'cover' }}
              onError={(event) => {
                const image = event.currentTarget;
                if (image.dataset.fallbackApplied === 'true') {
                  image.onerror = null;
                  image.src = FALLBACK_IMAGE_SETS.default[0];
                  return;
                }
                image.dataset.fallbackApplied = 'true';
                image.src = fallbackImageFor(story);
              }}
            />
            <div
              style={{
                pointerEvents: 'none',
                position: 'absolute',
                inset: 0,
                background: 'linear-gradient(to top, rgba(255, 255, 255, 0.55), transparent 60%, rgba(0, 0, 0, 0.05))',
              }}
            />
          </CardImageLayer>

          <CardBottomPanel $isActive={isActive}>
          <p
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              fontSize: typographyRole.caption.fontSize,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: palette.juhong[500],
            }}
          >
            {copy.badgeText}
          </p>
          <CardTitle>
            {copy.title}
          </CardTitle>
          <CardSub>
            {copy.subtitle}
          </CardSub>
          {isActive && (
            <span
              style={{
                marginTop: 8,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                fontSize: typographyRole.caption.fontSize,
                color: palette.juhong[500],
              }}
            >
              {copy.durationText} <span style={{ color: meok[700] }}>↗</span>
            </span>
          )}
          </CardBottomPanel>
        </CardSurface>
        <CardEdgeMask />
      </CardMotionButton>
    );
  },
  (previous, next) => {
    const previousVisible = Math.abs(previous.offset) <= 4;
    const nextVisible = Math.abs(next.offset) <= 4;
    if (!previousVisible && !nextVisible) return previous.story === next.story;
    return (
      previous.story === next.story &&
      previous.offset === next.offset &&
      previous.trackTransitionEnabled === next.trackTransitionEnabled
    );
  }
);

const TRANSITION_SAFETY_TIMEOUT_MS = 900;

const CardTitle = styled.h3`
  margin-top: 4px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  word-break: keep-all;
  font-family: var(--font-hanok);
  font-size: 0.9375rem;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.02em;
  color: ${meok[900]};

  [data-theme='dark'] & {
    color: ${meok[100]};
  }

  @media (min-width: 640px) {
    font-size: 1rem;
  }
`;

const CardSub = styled.p`
  margin-top: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: ${typographyRole.caption.fontSize};
  line-height: 1rem;
  color: ${meok[700]};

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

const IndicatorDot = styled.button<{ $active: boolean }>`
  height: 4px;
  border-radius: 9999px;
  border: none;
  cursor: pointer;
  transition: all 0.3s ease;

  ${({ $active }) =>
    $active
      ? `
        width: 2rem;
        background-color: ${palette.juhong[500]};
      `
      : `
        width: 6px;
        background-color: rgba(33, 30, 25, 0.2);
        &:hover {
          background-color: rgba(33, 30, 25, 0.5);
        }
      `}

  [data-theme='dark'] & {
    background-color: ${({ $active }) =>
      $active ? palette.juhong[500] : 'rgba(250, 250, 250, 0.32)'};

    &:hover {
      background-color: ${({ $active }) =>
        $active ? palette.juhong[500] : 'rgba(250, 250, 250, 0.56)'};
    }
  }
`;

export const SorimaruEditorialRail = React.memo<SorimaruEditorialRailProps>(
  function SorimaruEditorialRail({ stories, storySets, loadTheme, isActive = true, isLoading = false, error = null, onRetry, onSelectStory }) {
    const locale = useLocale();
    const [selectedKeyword, setSelectedKeyword] = useState(SORIMARU_THEME_CATEGORIES[0].keyword);
    const [cachedImageUrls, setCachedImageUrls] = useState<Record<string, string>>(() => {
      if (typeof window === 'undefined') return {};
      try {
        const stored = window.localStorage.getItem('onmaru_sorimaru_story_images');
        const parsed = stored ? JSON.parse(stored) : {};
        return parsed && typeof parsed === 'object' ? parsed : {};
      } catch {
        return {};
      }
    });
    const [activePosition, setActivePosition] = useState(0);
    const [trackTransitionEnabled, setTrackTransitionEnabled] = useState(true);
    const [autoResetToken, setAutoResetToken] = useState(0);
    const resetTimerRef = useRef<number | null>(null);
    const inputLockedRef = useRef(false);
    const unlockTimerRef = useRef<number | null>(null);
    const cardInteractionRef = useRef<(position: number) => void>(() => undefined);
    const trackRef = useRef<HTMLDivElement>(null);
    const [trackMetrics, setTrackMetrics] = useState({ cardWidth: 250, cardStep: 280 });

    const theme = SORIMARU_THEME_CATEGORIES.find(item => item.keyword === selectedKeyword) ?? SORIMARU_THEME_CATEGORIES[0];
    const [themeResult, setThemeResult] = useState<{code:string; items:SorimaruStorySummary[]} | null>(null);
    useEffect(() => {
      if (!loadTheme || !isActive) return;
      let active = true;
      loadTheme(theme.apiCategory).then(items => {
        if (active) setThemeResult({code:theme.apiCategory, items});
      }).catch(() => {
        if (active) setThemeResult({code:theme.apiCategory, items:[]});
      });
      return () => {active = false;};
    }, [loadTheme, isActive, theme.apiCategory]);
    const featured = useMemo(() => {
      const category =
        SORIMARU_THEME_CATEGORIES.find((item) => item.keyword === selectedKeyword) ??
        SORIMARU_THEME_CATEGORIES[0];
      const patterns: Record<string, RegExp> = {
        hanok: /한옥|고택|종택|\bhanok\b|historic house/i, market: /시장|장터|\bmarket\b/i,
        palace: /궁궐|궁전|궁$|palace/i, village: /마을|골목|village|alley/i,
        nature: /숲|둘레길|산책로|forest|trail/i, sound: /소리|국악|music|sound/i,
      };
      const source = loadTheme ? themeResult?.code === category.apiCategory
        ? themeResult.items : []
        : (storySets?.[category.label]?.length ? storySets[category.label] : stories)
        .filter(story => story.category === category.apiCategory ||
          patterns[category.id]?.test([story.title, story.audioTitle, ...story.contentTags].join(' ')));

      return source
        .map((story) =>
          !story.imageUrl && cachedImageUrls[story.storyId]
            ? { ...story, imageUrl: cachedImageUrls[story.storyId] }
            : story
        );
    }, [cachedImageUrls, selectedKeyword, stories, storySets, themeResult, loadTheme]);

    const activeIndex = featured.length
      ? ((activePosition % featured.length) + featured.length) % featured.length
      : 0;
    const activeStory = featured[activeIndex] ?? featured[0];

    const visibleVirtualPositions = useMemo(() => {
      const list: { pos: number; story: SorimaruStorySummary }[] = [];
      if (!featured.length) return list;
      for (const pos of getVisibleRailPositions(activePosition)) {
        const index = ((pos % featured.length) + featured.length) % featured.length;
        list.push({ pos, story: featured[index] });
      }
      return list;
    }, [activePosition, featured]);

    const skeletonPositions = useMemo(
      () => getVisibleRailPositions(activePosition).map((pos) => ({ pos })),
      [activePosition],
    );

    useEffect(() => {
      const updateTrackMetrics = () => {
        if (window.innerWidth < 640) {
          setTrackMetrics({ cardWidth: 175, cardStep: 195 });
        } else if (window.innerWidth < 1024) {
          setTrackMetrics({ cardWidth: 220, cardStep: 245 });
        } else {
          setTrackMetrics({ cardWidth: 250, cardStep: 280 });
        }
      };
      updateTrackMetrics();
      window.addEventListener('resize', updateTrackMetrics);
      return () => window.removeEventListener('resize', updateTrackMetrics);
    }, []);

    useEffect(() => {
      const resetId = window.setTimeout(() => {
        setActivePosition(0);
        setTrackTransitionEnabled(true);
      }, 0);
      return () => window.clearTimeout(resetId);
    }, [selectedKeyword]);

    useEffect(() => {
      const newlyCached = stories.reduce<Record<string, string>>(
        (result, story) => {
          if (story.storyId && story.imageUrl && isTrustedSorimaruImage(story.imageUrl)) result[story.storyId] = story.imageUrl;
          return result;
        },
        {}
      );
      if (!Object.keys(newlyCached).length) return;

      const cacheId = window.setTimeout(() => {
        setCachedImageUrls((previous) => {
          const next = { ...previous, ...newlyCached };
          try {
            window.localStorage.setItem('onmaru_sorimaru_story_images', JSON.stringify(next));
          } catch {

          }
          return next;
        });
      }, 0);
      return () => window.clearTimeout(cacheId);
    }, [stories]);

    const lockInputForTransition = useCallback(() => {
      inputLockedRef.current = true;
      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
      }
      unlockTimerRef.current = window.setTimeout(() => {
        inputLockedRef.current = false;
        unlockTimerRef.current = null;
      }, TRANSITION_SAFETY_TIMEOUT_MS);
    }, []);

    const moveBy = useCallback(
      (delta: number, resetAuto = true) => {
        if (!delta || featured.length < 2 || inputLockedRef.current) return;
        if (resetAuto) lockInputForTransition();
        if (resetAuto) setAutoResetToken((token) => token + 1);
        setActivePosition((position) => position + delta);
      },
      [featured.length, lockInputForTransition]
    );

    const moveTo = useCallback(
      (index: number) => {
        let delta = index - activeIndex;
        if (delta > featured.length / 2) delta -= featured.length;
        if (delta < -featured.length / 2) delta += featured.length;
        moveBy(delta);
      },
      [activeIndex, featured.length, moveBy]
    );

    useEffect(() => {
      if (!isActive || featured.length < 2 || isLoading) return;
      const timer = window.setInterval(() => moveBy(1, false), 7000);
      return () => window.clearInterval(timer);
    }, [autoResetToken, featured.length, isActive, isLoading, moveBy]);

    useEffect(
      () => () => {
        if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
        if (unlockTimerRef.current !== null) window.clearTimeout(unlockTimerRef.current);
      },
      []
    );









    useLayoutEffect(() => {
      const el = trackRef.current;
      if (!el || !isActive) return undefined;

      const targetX = -trackMetrics.cardStep * activePosition;

      if (!trackTransitionEnabled) {
        gsap.set(el, { x: targetX });
        return undefined;
      }

      const tween = gsap.to(el, {
        x: targetX,
        duration: 0.42,
        ease: 'power3.out',
        onComplete: () => {
          if (unlockTimerRef.current !== null) {
            window.clearTimeout(unlockTimerRef.current);
            unlockTimerRef.current = null;
          }
          inputLockedRef.current = false;
        },
      });

      return () => {
        tween.kill();
      };
    }, [activePosition, isActive, trackMetrics.cardStep, trackTransitionEnabled]);

    const handleCategoryChange = (keyword: string) => {
      if (keyword === selectedKeyword || inputLockedRef.current) return;
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);

      setSelectedKeyword(keyword);
      setTrackTransitionEnabled(false);
      setActivePosition(0);
      window.requestAnimationFrame(() => {
        setTrackTransitionEnabled(true);
      });
    };

    const showSkeleton = isLoading || Boolean(loadTheme && themeResult?.code !== theme.apiCategory && !featured.length);

    cardInteractionRef.current = (position) => {
      if (showSkeleton) return;
      const offset = position - activePosition;
      const story = visibleVirtualPositions.find((item) => item.pos === position)?.story;
      moveBy(offset);
      if (offset === 0 && story) onSelectStory(story, 'play');
    };

    const tabs = (
              <nav style={{ overflowX: 'auto', scrollbarWidth: 'none' }} aria-label="장면 카테고리">
                <div style={{ display: 'flex', minWidth: 'max-content', alignItems: 'center', gap: '1rem' }}>
                  {SORIMARU_THEME_CATEGORIES.map((category) => {
                    const isSelected = selectedKeyword === category.keyword;
                    return (
                      <CategoryTabButton
                        key={category.id}
                        type="button"
                        onClick={() => handleCategoryChange(category.keyword)}
                        aria-pressed={isSelected}
                        $isSelected={isSelected}
                      >
                        #{locale === 'en' ? ({hanok:'Hanok',market:'Traditional markets',village:'Traditional villages',palace:'Palaces',sound:'Music',nature:'Nature'} as Record<string,string>)[category.id] : category.keyword === '시장' ? '전통시장' : category.keyword === '마을' ? '전통마을' : category.keyword === '궁' ? '궁궐' : category.keyword === '길' ? '자연' : category.keyword}
                      </CategoryTabButton>
                    );
                  })}
                </div>
              </nav>
    );
    if (error && !showSkeleton && onRetry) {
      return (
        <section
          aria-label="소리마루 추천"
          style={{
            position: 'relative',
            marginLeft: 'auto',
            marginRight: 'auto',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 355,
            width: '100%',
            maxWidth: '72rem',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem 0',
          }}
        >
          <SorimaruRequestErrorState onRetry={onRetry} />
        </section>
      );
    }

    if (!activeStory && !showSkeleton) {
      return (
        <section
          aria-label="소리마루 추천"
          style={{
            position: 'relative',
            marginLeft: 'auto',
            marginRight: 'auto',
            display: 'flex',
            flexDirection: 'column',
            minHeight: 355,
            width: '100%',
            maxWidth: '72rem',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem 0',
          }}
        >
          {tabs}
          <OniSearchEmpty
            size="md"
            title={locale === 'en' ? 'No stories for this theme' : '이 주제의 이야기를 찾지 못했어요'}
            description={locale === 'en' ? 'Choose another theme.' : '다른 카테고리의 소리를 선택해 보세요.'}
          />
        </section>
      );
    }

    return (
      <section
        aria-label="소리마루 추천"
        aria-busy={showSkeleton}
        style={{
          position: 'relative',
          marginLeft: 'auto',
          marginRight: 'auto',
          width: '100%',
          maxWidth: 'none',
          padding: '0.75rem 0 1.5rem',
        }}
      >
        <div style={{ width: '100%', padding: 0 }}>
          <div style={{ position: 'relative', paddingBottom: '0.5rem', paddingTop: '0.25rem' }}>
            <div style={{ marginLeft: 'auto', marginRight: 'auto', marginBottom: '0.75rem', width: '100%', maxWidth: '72rem' }}>
              {tabs}
            </div>

            <CarouselStageWrapper>
              <NavSideButton
                type="button"
                onClick={() => moveBy(-1)}
                onDragStart={(event) => event.preventDefault()}
                draggable={false}
                disabled={showSkeleton || featured.length < 2}
                aria-label="이전 이야기"
                $side="left"
              >
                <span className="icon-box">
                  <HugeiconsIcon icon={ChevronLeftIcon} size={22} strokeWidth={2} />
                </span>
              </NavSideButton>

              <NavSideButton
                type="button"
                onClick={() => moveBy(1)}
                onDragStart={(event) => event.preventDefault()}
                draggable={false}
                disabled={showSkeleton || featured.length < 2}
                aria-label="다음 이야기"
                $side="right"
              >
                <span className="icon-box">
                  <HugeiconsIcon icon={ChevronRightIcon} size={22} strokeWidth={2} />
                </span>
              </NavSideButton>

                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    overflow: 'hidden',
                    maskImage: 'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
                    WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 5%, black 95%, transparent 100%)',
                    pointerEvents: 'none',
                  }}
                >
                  <div
                    ref={trackRef}
                    style={{
                      position: 'absolute',
                      left: '50%',
                      top: '1.75rem',
                      display: 'flex',
                      alignItems: 'flex-start',
                      willChange: 'transform',
                      pointerEvents: showSkeleton ? 'none' : 'auto',
                    }}
                  >
                    {showSkeleton
                      ? (visibleVirtualPositions.length ? visibleVirtualPositions : skeletonPositions).map(({ pos }) => (
                          <div
                            key={pos}
                            style={{
                              position: 'absolute',
                              left: `${pos * trackMetrics.cardStep - trackMetrics.cardWidth / 2}px`,
                              top: 0,
                            }}
                          >
                            <EditorialRailSkeletonCard offset={pos - activePosition} />
                          </div>
                        ))
                      : visibleVirtualPositions.map(({ pos, story: cardStory }) => (
                          <div
                            key={pos}
                            style={{
                              position: 'absolute',
                              left: `${pos * trackMetrics.cardStep - trackMetrics.cardWidth / 2}px`,
                              top: 0,
                            }}
                          >
                            <EditorialRailCard
                              story={cardStory}
                              position={pos}
                              offset={pos - activePosition}
                              trackTransitionEnabled={trackTransitionEnabled}
                              onInteractRef={cardInteractionRef}
                            />
                          </div>
                        ))}
                  </div>
                </div>
            </CarouselStageWrapper>

            {}
            <div style={{ position: 'relative', zIndex: 30, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: '1.25rem', paddingBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {featured.map((storyItem, index) => (
                  <IndicatorDot
                    key={`${storyItem.storyId}-${index}`}
                    type="button"
                    onClick={() => moveTo(index)}
                    $active={index === activeIndex}
                    aria-label={`${index + 1}번째 이야기 선택`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }
);
