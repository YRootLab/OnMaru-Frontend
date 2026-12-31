'use client';

import React, { useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { useTranslations } from 'next-intl';
import { AnimatePresence, motion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react'
import { HeartIcon, Cancel01Icon } from '@hugeicons/core-free-icons'
import type { SorimaruStorySummary } from '@/features/sorimaru-audio/domain/sorimaruStory';
import { useSorimaruAudioStore } from '@/features/sorimaru-audio/store/useSorimaruAudioStore';
import { palette, meok, surface, typographyRole } from '@/design-system/tokens';

interface SavedSoundDrawerProps {
  savedStories: SorimaruStorySummary[];
  onRemoveBookmark: (storyId: string) => void;
}

const FloatingOpenButton = styled.button`
  position: fixed;
  bottom: 5rem;
  right: 1rem;
  z-index: 40;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  background-color: #f8f8f7;
  padding: 0.625rem 0.875rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: ${meok[900]};
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  border-radius: 9999px;
  transition: color 0.2s ease, background-color 0.2s ease;

  [data-theme='dark'] & {
    background-color: rgba(32, 32, 32, 0.95);
    color: ${meok[100]};
    border: 1px solid rgba(255, 255, 255, 0.08);
    box-shadow: 0 4px 16px rgba(0, 0, 0, 0.4);
  }

  &:hover {
    color: ${palette.cheongrok[600]};
  }

  @media (min-width: 640px) {
    right: 1.5rem;
  }
`;

const DrawerBackdrop = styled(motion.button)`
  position: absolute;
  inset: 0;
  cursor: default;
  background-color: rgba(0, 0, 0, 0.5);
  border: none;
`;

const DrawerAside = styled(motion.aside)`
  position: relative;
  z-index: 10;
  display: flex;
  height: 100%;
  width: 100%;
  max-width: 28rem;
  flex-direction: column;
  background-color: #f8f8f7;
  padding: 1.5rem;
  color: ${meok[900]};
  box-shadow: -8px 0 32px rgba(0, 0, 0, 0.15);

  [data-theme='dark'] & {
    background-color: ${surface.dark.card};
    color: ${meok[100]};
    border-left: 1px solid rgba(255, 255, 255, 0.08);
  }

  @media (min-width: 640px) {
    padding: 2rem;
  }
`;

const DrawerHeader = styled.div`
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid rgba(33, 30, 25, 0.08);

  [data-theme='dark'] & {
    border-bottom-color: rgba(255, 255, 255, 0.08);
  }
`;

const CloseButton = styled.button`
  display: flex;
  height: 2rem;
  width: 2rem;
  align-items: center;
  justify-content: center;
  color: ${meok[700]};
  background: none;
  border: none;
  cursor: pointer;
  transition: color 0.15s ease;

  &:hover {
    color: ${palette.juhong[500]};
  }

  [data-theme='dark'] & {
    color: ${meok[400]};

    &:hover {
      color: ${palette.juhong[400]};
    }
  }
`;

const ScrollList = styled.div`
  margin-top: 1.5rem;
  flex: 1;
  overflow-y: auto;
  padding-right: 0.25rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const ItemRow = styled.div`
  display: flex;
  gap: 0.75rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid rgba(33, 30, 25, 0.06);

  [data-theme='dark'] & {
    border-bottom-color: rgba(255, 255, 255, 0.06);
  }
`;

const ThumbBox = styled.div<{ $src: string }>`
  height: 4rem;
  width: 5rem;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 8px;
  background-image: url("${({ $src }) => $src}");
  background-size: cover;
  background-position: center;

  [data-theme='dark'] & {
    background-color: rgba(255, 255, 255, 0.08);
  }

  img {
    height: 100%;
    width: 100%;
    object-fit: cover;
  }
`;

const DrawerSubText = styled.p`
  font-size: 0.75rem;
  line-height: 1.25rem;
  color: ${meok[700]};

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

export const SavedSoundDrawer: React.FC<SavedSoundDrawerProps> = ({
  savedStories,
  onRemoveBookmark,
}) => {
  const t = useTranslations('sorimaru.saved');
  const [isOpen, setIsOpen] = useState(false);
  const currentStory = useSorimaruAudioStore((state) => state.currentStory);
  const isPlaying = useSorimaruAudioStore((state) => state.isPlaying);
  const selectAndLoadStory = useSorimaruAudioStore((state) => state.selectAndLoadStory);
  const setIsPlaying = useSorimaruAudioStore((state) => state.setIsPlaying);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handlePlay = (story: SorimaruStorySummary) => {
    if (currentStory?.storyId === story.storyId) {
      setIsPlaying(!isPlaying);
    } else {
      void selectAndLoadStory(story, 'play').catch(() => undefined);
    }
  };

  return (
    <>
      <FloatingOpenButton
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={t('openLabel', { count: savedStories.length })}
      >
        <HugeiconsIcon icon={HeartIcon} size={14} strokeWidth={2} fill="currentColor" style={{ color: palette.cheongrok[500] }} />
        {t('title')}
        <span style={{ fontFamily: 'var(--font-hanok)', fontVariantNumeric: 'tabular-nums', fontSize: typographyRole.caption.fontSize, color: meok[700] }}>
          {savedStories.length}
        </span>
      </FloatingOpenButton>

      <AnimatePresence>
        {isOpen && (
          <div
            style={{ position: 'fixed', inset: 0, zIndex: 50, display: 'flex', justifyContent: 'flex-end' }}
            role="dialog"
            aria-modal="true"
            aria-label={t('drawerLabel')}
          >
            <DrawerBackdrop
              type="button"
              aria-label={t('closeDrawer')}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
            />

            <DrawerAside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            >
              <DrawerHeader>
                <div>
                  <p style={{ fontSize: '0.75rem', fontWeight: 600, color: palette.cheongrok[500] }}>{t('subtitle')}</p>
                  <h2 style={{ marginTop: '0.25rem', fontFamily: 'var(--font-hanok)', fontSize: '1.5rem', fontWeight: 700, letterSpacing: '-0.045em' }}>
                    {t('title')}
                  </h2>
                </div>
                <CloseButton
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label={t('closeDrawer')}
                >
                  <HugeiconsIcon icon={Cancel01Icon} size={22} strokeWidth={2} />
                </CloseButton>
              </DrawerHeader>

              <DrawerSubText style={{ marginTop: '1rem' }}>
                {t('description')}
              </DrawerSubText>

              <ScrollList>
                {savedStories.length === 0 ? (
                  <div style={{ padding: '4rem 0', textAlign: 'center', fontSize: '0.75rem', lineHeight: '1.5rem', color: meok[700] }}>
                    {t('emptyTitle')}
                    <br />
                    {t('emptyDesc')}
                  </div>
                ) : (
                  savedStories.map((story, index) => {
                    const isCurrentPlaying = currentStory?.storyId === story.storyId && isPlaying;
                    const imageSrc =
                      story.imageUrl ||
                      'https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=800&q=80';
                    return (
                      <ItemRow key={`${story.storyId}-${index}`}>
                        <ThumbBox $src={imageSrc}>
                          <img
                            src={imageSrc}
                            alt=""
                          />
                        </ThumbBox>
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <p style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: typographyRole.caption.fontSize, color: palette.juhong[500] }}>
                            {story.region.name || t('placeFallback')}
                          </p>
                          <button
                            type="button"
                            onClick={() => handlePlay(story)}
                            style={{ marginTop: 2, display: 'block', maxWidth: '100%', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                          >
                            <h3 style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontFamily: 'var(--font-hanok)', fontSize: '0.875rem', fontWeight: 700 }}>
                              {story.audioTitle || story.title}
                            </h3>
                            <p style={{ marginTop: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: typographyRole.caption.fontSize, color: meok[700] }}>
                              {story.audioTitle}
                            </p>
                          </button>
                          <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 12 }}>
                            <button
                              type="button"
                              onClick={() => handlePlay(story)}
                              style={{ fontSize: typographyRole.caption.fontSize, fontWeight: 600, color: palette.juhong[500], background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                            >
                              {isCurrentPlaying ? t('playPause') : t('playStart')}
                            </button>
                            <button
                              type="button"
                              onClick={() => onRemoveBookmark(story.storyId)}
                              style={{ fontSize: typographyRole.caption.fontSize, color: meok[700], background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}
                            >
                              {t('removeBookmark')}
                            </button>
                          </div>
                        </div>
                      </ItemRow>
                    );
                  })
                )}
              </ScrollList>

              <p style={{ paddingTop: '1rem', fontSize: typographyRole.caption.fontSize, color: meok[700], borderTop: '1px solid rgba(33, 30, 25, 0.08)' }}>
                {t('deviceOnly')}
              </p>
            </DrawerAside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};
