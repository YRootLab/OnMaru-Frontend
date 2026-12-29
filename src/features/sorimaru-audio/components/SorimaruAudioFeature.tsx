'use client';

import { useNearbyLocation } from '../application/useNearbyLocation';
import { localizedRepository } from '../application/localizedRepository';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import styled from '@emotion/styled';
import { useLocale, useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { HugeiconsIcon } from '@hugeicons/react'
import { AlertCircleIcon, RotateCcwIcon } from '@hugeicons/core-free-icons'
import { StoryCarousel } from './StoryCarousel';
import { SorimaruArchiveBrowse } from './SorimaruArchiveBrowse';
import { SorimaruArchiveMetaBar } from './SorimaruArchiveMetaBar';
import { CategoryTagFilter } from './CategoryTagFilter';
import { SorimaruPagination } from './SorimaruPagination';
import { SavedSoundDrawer } from './SavedSoundDrawer';
import { SorimaruAutoSliceRail } from '@/private/core-ui/sorimaru/SorimaruAutoSliceRail';
import { SorimaruEditorialRail } from '@/private/core-ui/sorimaru/SorimaruEditorialRail';
import { SoundConstellationSection } from '@/private/core-ui/sorimaru/SoundConstellationSection';
import { LocalMiniPlayer } from '@/private/core-ui/sorimaru/LocalMiniPlayer';
import { SorimaruAtmosphereBackground } from './SorimaruAtmosphereBackground';
import type { SorimaruBackgroundVariant } from '@/features/sorimaru-audio/background/sorimaruBackground.types';
import SharedSectionHeading from '@/shared/components/SectionHeading';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/store/useSorimaruAudioStore';
import type { SorimaruRepository } from '@/features/sorimaru-audio/application/SorimaruRepository';
import type { SorimaruStoryPage, SorimaruStorySummary } from '@/features/sorimaru-audio/domain/sorimaruStory';
import { SorimaruDependencyProvider, useSorimaruApiService } from '@/features/sorimaru-audio/context/SorimaruDependencyContext';
import { type SorimaruSelectionIntent } from './sorimaruInitialLoad';
import { useSorimaruCatalog } from '@/features/sorimaru-audio/hooks/useSorimaruCatalog';
import { useSorimaruDetailSelection } from '@/features/sorimaru-audio/hooks/useSorimaruDetailSelection';
import { useSorimaruRegionStories } from '@/features/sorimaru-audio/presentation/hooks/useSorimaruRegionStories';
import { useViewportActivation } from '@/shared/hooks/useViewportActivation';
import { SOUND_CONSTELLATION_API_ROOT_MARGIN } from '@/private/core-ui/sorimaru/soundConstellationMotion';
import { palette, meok, surface } from '@/design-system/tokens';
import { HanjiDeckleEdge } from '@/shared/components/HanjiDeckleEdge';
import { NearbyLocationDescription } from '@/features/sorimaru-audio/presentation/NearbyLocationDescription';

const AllStoriesModal = dynamic(
  () => import('./AllStoriesModal').then((module) => module.AllStoriesModal),
  { ssr: false },
);



const FeatureContainer = styled.div`
  position: relative;
  isolation: isolate;
  min-height: 100dvh;
  padding-bottom: 6rem;
  color: ${meok[900]};
  font-family: var(--font-hanok);
  background-color: transparent;
  transition: background-color 0.3s ease, color 0.3s ease;

  [data-theme='dark'] & {
    color: ${meok[100]};
    background-color: ${surface.dark.app};
  }

  &::selection {
    background-color: ${palette.juhong[100]};
    color: ${palette.juhong[800]};
  }
`;

const ContentLayer = styled.div`
  position: relative;
  z-index: 10;
  min-width: 0;
`;

const AudioSection = styled.div`
  width: 100%;
  padding: 2.5rem 0;

  @media (min-width: 640px) {
    padding: 3.5rem 0;
  }
`;

const ErrorAlert = styled.div`
  position: fixed;
  left: 50%;
  top: 5rem;
  z-index: 60;
  display: flex;
  width: min(92vw, 460px);
  transform: translateX(-50%);
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  border-radius: 1rem;
  background-color: #f8f8f7;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  color: ${meok[700]};
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);

  [data-theme='dark'] & {
    background-color: ${surface.dark.card};
    color: ${meok[200]};
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }
`;

const ErrorAlertMessage = styled.div`
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 0.5rem;
`;

const ErrorAlertIcon = styled(HugeiconsIcon)`
  flex-shrink: 0;
  color: ${palette.juhong[600]};

  [data-theme='dark'] & {
    color: ${palette.juhong[400]};
  }
`;

const RetryButton = styled.button`
  display: inline-flex;
  flex-shrink: 0;
  align-items: center;
  gap: 0.375rem;
  border-radius: 9999px;
  background-color: ${palette.juhong[500]};
  padding: 0.375rem 0.75rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: #ffffff;
  border: none;
  cursor: pointer;
  transition: background-color 0.15s ease;

  &:hover {
    background-color: ${palette.juhong[600]};
  }
`;

const MainSections = styled.main`
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 2rem;

  @media (min-width: 640px) {
    gap: 3rem;
  }

  @media (max-width: 480px) {
    gap: 1.5rem;
  }
`;

const HeroStageDiv = styled.div`
  margin-top: 1.5rem;
  padding-bottom: clamp(40px, 5vh, 64px);

  @media (min-width: 768px) {
    margin-top: clamp(5.5rem, 9vh, 6.5rem);
  }

  @media (max-width: 480px) {
    margin-top: 1rem;
    padding-bottom: clamp(28px, 4vh, 48px);
  }
`;

const SectionGradientTitle = styled(SharedSectionHeading)``;

const CenteredContainer = styled.div`
  margin-left: auto;
  margin-right: auto;
  width: min(calc(100% - 32px), 1140px);
  max-width: 1140px;
  padding-left: 0;
  padding-right: 0;

  @media (max-width: 1024px) {
    width: calc(100% - 32px);
  }

  @media (max-width: 640px) {
    width: calc(100% - 32px);
  }
`;

const NearbyGuide = styled.div`
  display: flex;
  align-items: center;
  gap: 18px;
  margin-top: 24px;
  padding: 18px 0;
  border-block: 1px solid rgba(128,128,128,.24);
  img { width: 100px; height: 100px; flex: none; }
  p { margin: 0; font-size: 16px; line-height: 1.6; word-break: keep-all; }
  > div { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 14px; margin-left: auto; }
  a { color: inherit; text-decoration: underline; text-underline-offset: 4px; font-size: 14px; line-height: 44px; }
  @media(max-width: 760px) {
    display: grid;
    grid-template-columns: 72px 1fr;
    gap: 8px 12px;
    img { width: 76px; height: 76px; }
    p { font-size: 15px; }
    > div { grid-column: 1 / -1; margin: 0; }
  }
`;

const SectionDescription = styled.p<{ $notice?: boolean }>`
  margin-top: 6px;
  max-width: 36rem;
  font-size: 0.875rem;
  line-height: 1.25rem;

  ${({ $notice }) =>
    $notice
      ? `
        white-space: normal;
        font-weight: 500;
      `
      : `
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      `}

  color: ${meok[700]};

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

const SectionSubText = styled.span`
  color: ${meok[700]};

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

const LocationButton = styled.button`
  display: inline-flex;
  min-height: 44px;
  align-items: center;
  gap: 8px;
  border-radius: 999px;
  padding: 0 18px;
  font-size: 15px;
  font-weight: 600;
  background: #242424;
  color: white;
  cursor: pointer;
  [data-theme='dark'] & { background: #faf8f4; color: #242424; }
  &:focus-visible { outline: 3px solid #ed692b; outline-offset: 3px; }
  &:disabled { cursor: wait; opacity: .78; }
`;

export interface SorimaruAudioFeatureProps {
  apiService?: SorimaruRepository;
  initialPage?: SorimaruStoryPage;
  initialNearbyStories?: SorimaruStorySummary[];
  initialHeroStorySets?: Record<string, SorimaruStorySummary[]>;
  regionCode?: string;
  onLocationChange?: (latitude: number, longitude: number) => void;
  backgroundVariant?: SorimaruBackgroundVariant;
}

export const SorimaruAudioFeature: React.FC<SorimaruAudioFeatureProps> = ({
  apiService,
  initialPage,
  initialNearbyStories,
  initialHeroStorySets,
  onLocationChange,
  backgroundVariant,
}) => {
  const searchParams = useSearchParams();
  const trackParam = searchParams.get('track');
  const keywordParam = searchParams.get('keyword') || searchParams.get('query');
  const titleParam = searchParams.get('title');
  const stidParam = searchParams.get('stid');
  const autoPlayParam = searchParams.get('autoPlay');
  const locale = useLocale();
  const source = useSorimaruApiService(apiService);
  const activeApiService = React.useMemo(() => localizedRepository(source, locale), [source, locale]);
  const { ref: regionSectionRef, isActive: regionSectionActive } = useViewportActivation<HTMLDivElement>({
    rootMargin: SOUND_CONSTELLATION_API_ROOT_MARGIN,
  });
  const { ref: editorialSectionRef, isActive: editorialSectionActive } = useViewportActivation<HTMLDivElement>({
    rootMargin: '0px',
    once: false,
  });
  const regionStories = useSorimaruRegionStories(activeApiService, regionSectionActive);
  const selectedCategory = useSorimaruAudioStore((s) => s.selectedCategory);
  const searchQuery = useSorimaruAudioStore((s) => s.searchQuery);
  const isPlaying = useSorimaruAudioStore((s) => s.isPlaying);
  const selectAndLoadStory = useSorimaruAudioStore((s) => s.selectAndLoadStory);
  const hydrateSavedStories = useSorimaruAudioStore((s) => s.hydrateSavedStories);
  const korean = locale === 'ko';
  const t = useTranslations('sorimaru.feature');
  const { catalog, initialData, initialError, initialLoading, currentPage, goToPage, retry } = useSorimaruCatalog(
    activeApiService, selectedCategory, undefined, initialPage,
  );
  const selectFromIntent = useSorimaruDetailSelection(activeApiService);
  const { locate, phase, busy, stories: nearbyStories } = useNearbyLocation(
    activeApiService, initialNearbyStories, onLocationChange,
  );
  const found = phase === 'locationFound' || (phase === 'locationDefault' && nearbyStories.length > 0);
  const heroStorySets = initialData ? { '추천': initialData.heroStories } : initialHeroStorySets ?? {};
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    void hydrateSavedStories();
  }, [hydrateSavedStories]);

  const [selectionError, setSelectionError] = useState<Error | null>(null);
  const pendingSelectionRef = useRef<(SorimaruSelectionIntent & { autoPlay: boolean }) | null>(null);
  const pendingRailSelectionRef = useRef<SorimaruStorySummary | null>(null);
  const currentCatalogPage = catalog.pages[currentPage - 1];
  const storyList = (currentCatalogPage?.items ?? []).filter((story) => {
    if (!searchQuery) return true;
    const keyword = searchQuery.toLowerCase();
    return [story.title, story.audioTitle, story.region.name, ...story.contentTags]
      .some((value) => value.toLowerCase().includes(keyword));
  });
  const editorialRailStories = React.useMemo(
    () => initialData?.heroStories
      ?? initialHeroStorySets?.['추천']
      ?? initialPage?.items
      ?? catalog.pages[0]?.items
      ?? [],
    [catalog.pages, initialData?.heroStories, initialHeroStorySets, initialPage?.items],
  );
  const apiError = initialError || catalog.error || selectionError
    ? t('apiError')
    : null;
  const totalArchivePages = Math.ceil((currentCatalogPage?.totalCount ?? 0) / 20);
  const handleRailStorySelection = useCallback((summary: SorimaruStorySummary, intent: 'play') => {
    pendingRailSelectionRef.current = summary;
    void selectAndLoadStory(summary, intent, activeApiService)
      .then(() => {
        if (pendingRailSelectionRef.current !== summary) return;
        pendingRailSelectionRef.current = null;
        setSelectionError(null);
      })
      .catch((reason: unknown) => {
        if (pendingRailSelectionRef.current !== summary) return;
        setSelectionError(reason instanceof Error ? reason : new Error('Sorimaru detail request failed'));
      });
  }, [activeApiService, selectAndLoadStory]);

  const handleRegionStorySelection = useCallback((summary: SorimaruStorySummary) => {
    const player = useSorimaruAudioStore.getState();
    if (player.currentStory?.storyId === summary.storyId) player.setIsPlaying(!player.isPlaying);
    else handleRailStorySelection(summary, 'play');
  }, [handleRailStorySelection]);

  const retryRegionRequests = () => {
    if (regionStories.groupsState.error) void regionStories.retryGroups();
    else if (regionStories.regionStoriesState.error) void regionStories.retryRegion();
  };

  useEffect(() => {
    let active = true;
    const intent = { stid: stidParam, title: titleParam, keyword: keywordParam, track: trackParam, autoPlay: autoPlayParam === 'true' };
    pendingSelectionRef.current = intent;
    const loadedStories = [...(initialData?.archive?.items ?? initialPage?.items ?? []), ...catalog.pages.flatMap((page) => page.items)];
    void selectFromIntent(loadedStories, intent).then(() => {
      if (active) setSelectionError(null);
    }).catch((reason: unknown) => {
      if (active) setSelectionError(reason instanceof Error ? reason : new Error('Sorimaru detail request failed'));
    });
    return () => { active = false; };
  }, [stidParam, titleParam, keywordParam, trackParam, autoPlayParam, initialData, initialPage, catalog.pages, selectFromIntent]);

  const retryApiRequests = () => {
    if (initialError || catalog.error) {
      void retry();
    } else if (selectionError && pendingRailSelectionRef.current) {
      setSelectionError(null);
      handleRailStorySelection(pendingRailSelectionRef.current, 'play');
    } else if (selectionError && pendingSelectionRef.current) {
      setSelectionError(null);
      const loadedStories = [...(initialData?.archive?.items ?? initialPage?.items ?? []), ...catalog.pages.flatMap((page) => page.items)];
      void selectFromIntent(loadedStories, pendingSelectionRef.current, true)
        .then(() => setSelectionError(null))
        .catch((reason: unknown) => setSelectionError(reason instanceof Error ? reason : new Error('Sorimaru detail request failed')));
    }
  };

  return (
    <SorimaruDependencyProvider apiService={activeApiService}>
      <FeatureContainer>
        {}
        <SorimaruAtmosphereBackground
          variant={backgroundVariant}
          selectedCategory={selectedCategory}
          isPlaying={isPlaying}
        />
        <ContentLayer>
          {apiError && (
            <ErrorAlert role="alert">
              <ErrorAlertMessage>
                <ErrorAlertIcon icon={AlertCircleIcon} size={18} aria-hidden="true" />
                <span>{apiError}</span>
              </ErrorAlertMessage>
              <RetryButton type="button" onClick={retryApiRequests}>
                <HugeiconsIcon icon={RotateCcwIcon} size={14} aria-hidden="true" />
                {t('retry')}
              </RetryButton>
            </ErrorAlert>
          )}

          <MainSections>
            {}
            <HeroStageDiv data-sorimaru-stage="featured">
              <SorimaruAutoSliceRail stories={storyList} storySets={heroStorySets} />
              {initialData?.archive?.languageStatus === 'FALLBACK' && !korean && (
                <p role="status" style={{ width: 'min(1140px, calc(100% - 32px))', margin: '0 auto' }}>
                  {locale === 'ja' ? 'この言語の音声がないため、韓国語で再生します。' : locale === 'zh' ? '暂无该语言的音频，将播放韩语原声。' : 'Audio is currently available in Korean. You can still save and share it.'}
                </p>
              )}
            </HeroStageDiv>

            {}
            <div style={{ minHeight: '660px', paddingBottom: '2.5rem' }}>
              <div
                ref={editorialSectionRef}
                style={{ marginTop: '1rem', width: '100%' }}
                data-sorimaru-stage="themes"
              >
                <CenteredContainer>
                  <div style={{ paddingTop: '1rem' }}>
                    <SectionGradientTitle
                      headingLevel={3}
                      title={t('editorialTitle')}
                    />
                  </div>
                  <div style={{ marginTop: '0.5rem' }}>
                    <SorimaruEditorialRail
                      stories={editorialRailStories}
                      storySets={heroStorySets}
                      isActive={editorialSectionActive}
                      isLoading={initialLoading || catalog.status === 'loading'}
                      error={catalog.error}
                      onRetry={retryApiRequests}
                      onSelectStory={handleRailStorySelection}
                    />
                  </div>
                </CenteredContainer>
              </div>
            </div>

            <AudioSection style={{ minHeight: '760px' }}>
              <div ref={regionSectionRef} style={{ width: '100%' }}>
                <SoundConstellationSection
                  groupsState={regionStories.groupsState}
                  regionStoriesState={regionStories.regionStoriesState}
                  selectedRegionId={regionStories.selectedRegionId}
                  onSelectRegion={regionStories.selectRegion}
                  onLoadMore={regionStories.loadNextRegionPage}
                  onSelectStory={handleRegionStorySelection}
                  onRetry={retryRegionRequests}
                />
              </div>
            </AudioSection>

            {}
            <AudioSection style={{ minHeight: nearbyStories.length ? '440px' : 'auto' }}>
              <section
                id="nearby" aria-labelledby="nearby-stories-heading"
                style={{ width: '100%', scrollMarginTop: 98 }}
                data-sorimaru-stage="nearby"
              >
                <CenteredContainer>
                  <SectionGradientTitle id="nearby-stories-heading" title={t('nearbyTitle')} />
                  <NearbyGuide>
                    {!found && <img src="/images/character/Oni_click.png" width="100" height="100" loading="lazy" alt="" />}
                    <p role="status" aria-live="polite">
                      <NearbyLocationDescription message={found
                        ? t('locationFound', { count: nearbyStories.length }) : t(phase)} />
                    </p>
                    <div>
                      {phase !== 'locationUnsupported' && (
                        <LocationButton type="button" onClick={locate} disabled={busy}>
                          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6">
                            <circle cx="10" cy="10" r="6.6" /><circle cx="10" cy="10" r="2.2" />
                            <path d="M10 0v4m0 12v4M0 10h4m12 0h4" />
                          </svg>
                          {phase === 'nearbyLoading' ? t('nearbyLoading') : busy ? t('locating') : t('useMyLocation')}
                        </LocationButton>
                      )}
                      {!found && <a href="#sorimaru-archive">{t('browseAll')}</a>}
                    </div>
                  </NearbyGuide>
                  {nearbyStories.length > 0 && (
                    <div style={{ marginTop: '1.25rem' }}>
                      <StoryCarousel stories={nearbyStories} isLoading={false} />
                    </div>
                  )}
                </CenteredContainer>
              </section>
            </AudioSection>

            {}
            <AudioSection id="sorimaru-archive" style={{ scrollMarginTop: 98 }}>
              <section
                style={{ width: '100%' }}
                data-sorimaru-stage="archive"
              >
                <CenteredContainer>
                  <div style={{ marginBottom: '0.75rem' }}>
                    <SectionGradientTitle
                      id="archive-heading"
                      title={t('archiveTitle')}
                    />
                    <SectionDescription>
                      {t('archiveDesc')}
                    </SectionDescription>
                  </div>

                  <div>
                    <CategoryTagFilter />
                  </div>

                  <div>
                    <SorimaruArchiveMetaBar
                      resultCount={storyList.length}
                      totalCount={searchQuery ? undefined : currentCatalogPage?.totalCount}
                    />
                  </div>

                  <div style={{ position: 'relative', overflow: 'visible' }}>
                    <SorimaruArchiveBrowse
                      stories={storyList}
                      isLoading={catalog.status === 'loading' || catalog.loadingNext}
                      error={catalog.error}
                      onRetry={retryApiRequests}
                    />
                  </div>

                  <div>
                    <SorimaruPagination
                      currentPage={currentPage}
                      totalPages={totalArchivePages}
                      onPageChange={(page) => { void goToPage(page); }}
                      isLoading={catalog.status === 'loading' || catalog.loadingNext}
                    />
                  </div>
                </CenteredContainer>
              </section>
            </AudioSection>
          </MainSections>
        </ContentLayer>

        <LocalMiniPlayer />
        {isModalOpen && (
          <AllStoriesModal isOpen onClose={() => setIsModalOpen(false)} allStories={storyList} />
        )}
      </FeatureContainer>
    </SorimaruDependencyProvider>
  );
};
