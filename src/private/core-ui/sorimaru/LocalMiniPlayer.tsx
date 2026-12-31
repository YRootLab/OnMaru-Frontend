'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { mapLink } from '@/features/map/public/geometry';
import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSorimaruAudioStore, useSorimaruAudioPlayer } from '@/features/sorimaru-audio/public/player';
import { useSorimaruImage } from '@/features/sorimaru-audio/public/explore';
import { SorimaruRoadview } from './SorimaruRoadview';
import { PlayerTranscriptPanel } from './PlayerTranscriptPanel';

import { useIsAppleDevice } from '@/shared/hooks/useIsAppleDevice';
import { livelyBottomSheetSpring } from '@/shared/motion/modalMotion';
import { FloatingPlayer } from './FloatingPlayer';
import { PlayerDrawerHeader, type ViewMode } from './PlayerDrawerHeader';
import { PlayerTransport } from './PlayerTransport';
import { storyHashtags } from './storyHashtags';
import { usePlayerVisibility } from './usePlayerVisibility';
import {
  DrawerBackdrop, DrawerPanel, MainViewArea, RoadviewSplitModeContainer,
  TopMediaWrap, CompactTranscriptWrap, FullTranscriptModeContainer, FullStoryMeta,
  HashtagsScrollWrap, HashtagChip, FullTranscriptPanelWrap
} from './PlayerDrawer.styles';

export { LiveAudioVisualizer } from './PlayerTransport';

export const LocalMiniPlayer: React.FC = () => {
  const english = useLocale() === 'en';
  const story = useSorimaruAudioStore((s) => s.currentStory);
  const isPlaying = useSorimaruAudioStore((s) => s.isPlaying);
  const currentTime = useSorimaruAudioStore((s) => s.currentTime);
  const duration = useSorimaruAudioStore((s) => s.duration);
  const playbackRate = useSorimaruAudioStore((s) => s.playbackRate);
  const setPlaybackRate = useSorimaruAudioStore((s) => s.setPlaybackRate);
  const activeIndex = useSorimaruAudioStore((s) => s.activeScriptIndex);
  const lines = useSorimaruAudioStore((s) => s.parsedScriptLines);
  const isExpanded = useSorimaruAudioStore((s) => s.isPlayerExpanded);
  const setIsPlaying = useSorimaruAudioStore((s) => s.setIsPlaying);
  const setIsExpanded = useSorimaruAudioStore((s) => s.setIsPlayerExpanded);
  const savedStories = useSorimaruAudioStore((s) => s.savedStories);
  const toggleSavedStory = useSorimaruAudioStore((s) => s.toggleSavedStory);
  const { seekTo, analyserRef } = useSorimaruAudioPlayer(true);
  const imgSrc = useSorimaruImage(story);
  const isVisible = usePlayerVisibility(story?.audioUrl, isExpanded);
  const isApple = useIsAppleDevice();
  const [oniVideoError, setOniVideoError] = useState(false);
  const [activeViewMode, setActiveViewMode] = useState<ViewMode>('roadview');
  const [showOniBubble, setShowOniBubble] = useState(false);

  useEffect(() => {
    if (!showOniBubble) return undefined;
    const timer = setTimeout(() => setShowOniBubble(false), 2800);
    return () => clearTimeout(timer);
  }, [showOniBubble]);

  if (!story) return null;

  const audioProgress = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;
  const isSaved = savedStories.some((saved) => saved.storyId === story.storyId);

  const closePlayer = () => {
    setIsExpanded(false);
  };
  const toggleSaved = () => toggleSavedStory(story);
  const transcript = (
    <PlayerTranscriptPanel
      lines={lines}
      activeLineId={lines[activeIndex]?.id}
      onSeek={seekTo}
      imageUrl={imgSrc || story.imageUrl || undefined}
      isLoading={!lines.length}
      isPlaying={isPlaying}
      seamless
    />
  );

  return (
    <>

      <AnimatePresence>
        {isVisible && !isExpanded && (
          <FloatingPlayer
            key="mini-player-floating-bar"
            story={story}
            currentTime={currentTime}
            duration={duration}
            isPlaying={isPlaying}
            isSaved={isSaved}
            audioProgress={audioProgress}
            showOniBubble={showOniBubble}
            useStillImage={isApple || oniVideoError}
            onToggleBubble={() => setShowOniBubble((prev) => !prev)}
            onVideoError={() => setOniVideoError(true)}
            onExpand={() => setIsExpanded(true)}
            onTogglePlayback={() => setIsPlaying(!isPlaying)}
            onToggleSaved={toggleSaved}
            onOpenTranscript={() => {
              setActiveViewMode('transcript');
              setIsExpanded(true);
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isExpanded && (
          <DrawerBackdrop
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            onClick={closePlayer}
          >
            <DrawerPanel
              initial={{ opacity: 0, y: '80%' }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: '80%' }}
              transition={livelyBottomSheetSpring}
              onClick={(event) => event.stopPropagation()}
            >
              <PlayerDrawerHeader
                activeViewMode={activeViewMode}
                setActiveViewMode={setActiveViewMode}
                isSaved={isSaved}
                onToggleSaved={toggleSaved}
                closePlayer={closePlayer}
              />

              <MainViewArea>
                <AnimatePresence mode="wait">
                  {activeViewMode === 'roadview' ? (
                    <RoadviewSplitModeContainer
                      key="roadview-split-view"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                    >

                      <TopMediaWrap>
                        <SorimaruRoadview
                          mapX={story.coordinates ? String(story.coordinates.lng) : ''}
                          mapY={story.coordinates ? String(story.coordinates.lat) : ''}
                          fallbackImage={imgSrc}
                          title={story.title}
                          analyserRef={analyserRef}
                          isPlaying={isPlaying}
                        />
                      </TopMediaWrap>

                      <CompactTranscriptWrap>
                        {transcript}
                      </CompactTranscriptWrap>
                    </RoadviewSplitModeContainer>
                  ) : (
                    <FullTranscriptModeContainer
                      key="full-transcript-view"
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                    >

                      <FullStoryMeta>
                        <motion.h3 className="main-title">
                          {story.audioTitle || story.title || (english ? 'Hanok stories' : '한옥 소리 이야기')}
                        </motion.h3>
                        {story.coordinates && <Link style={{display:'inline-block',padding:'10px 0',color:'inherit',textDecoration:'underline',textUnderlineOffset:4}} href={mapLink({id:story.linkedPlaceId||undefined,name:story.title,...story.coordinates})}>{english ? 'View on map ↗' : '지도마루에서 보기 ↗'}</Link>}
                        <motion.p className="sub-info">
                          <span>{story.title !== story.audioTitle ? story.title : null}</span>
                        </motion.p>
                        <HashtagsScrollWrap aria-label="이야기 관련 해시태그">
                          {storyHashtags(story).map((tag, idx) => (
                            <HashtagChip key={idx}>{tag}</HashtagChip>
                          ))}
                        </HashtagsScrollWrap>
                      </FullStoryMeta>

                      <FullTranscriptPanelWrap>
                        {transcript}
                      </FullTranscriptPanelWrap>
                    </FullTranscriptModeContainer>
                  )}
                </AnimatePresence>
              </MainViewArea>

              <PlayerTransport
                currentTime={currentTime}
                duration={duration}
                isPlaying={isPlaying}
                audioProgress={audioProgress}
                playbackRate={playbackRate}
                setPlaybackRate={setPlaybackRate}
                setIsPlaying={setIsPlaying}
                seekTo={seekTo}
              />
            </DrawerPanel>
          </DrawerBackdrop>
        )}
      </AnimatePresence>
    </>
  );
};
