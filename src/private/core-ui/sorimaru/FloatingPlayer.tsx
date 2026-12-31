import { useLocale } from 'next-intl';
import React from 'react';
import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import { HeartIcon } from '@hugeicons/core-free-icons';
import { meok, typographyRole, palette } from '@/design-system/tokens';
import { formatTime, PlayPauseIcon } from './PlayerTransport';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=800&q=80';
const ONI_LISTEN_SRC = '/videos/Oni_listen_no_bg.webm';

const FloatingBarContainer = styled(motion.div)`
  position: fixed;
  bottom: calc(6.25rem + env(safe-area-inset-bottom));
  left: 0;
  right: 0;
  margin: 0 auto;
  width: min(calc(100% - 1.5rem), 36rem);
  z-index: 110;
  overflow: visible;
  border-radius: 1.35rem;
  background-color: rgba(255, 255, 255, 0.98);
  padding: 0.625rem 0.875rem 0.875rem;
  backdrop-filter: blur(24px);
  box-shadow: 0 10px 36px rgba(0, 0, 0, 0.1);
  border: 1px solid rgba(0, 0, 0, 0.05);

  [data-theme='dark'] & {
    background-color: rgba(21, 21, 21, 0.95);
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.6);
    border: 1px solid rgba(255, 255, 255, 0.08);
  }

  @media (min-width: 640px) {
    padding: 0.75rem 1rem 1rem;
  }
  @media (min-width: 768px) {
    bottom: calc(2.25rem + env(safe-area-inset-bottom));
    z-index: 50;
  }
`;

const FloatingOniSeat = styled(motion.button)`
  position: absolute;
  bottom: calc(100% - 30px);
  right: 18px;
  width: 124px;
  height: 114px;
  z-index: 20;
  pointer-events: auto;
  cursor: pointer;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: none;
  border: none;
  padding: 0;

  &:focus-visible {
    outline: 2px solid ${palette.juhong[500]};
    outline-offset: 4px;
    border-radius: 8px;
  }

  @media (max-width: 640px) {
    bottom: calc(100% - 24px);
    right: 8px;
    width: 96px;
    height: 88px;
  }

  &:hover .floating-oni-bubble {
    opacity: 1;
    transform: translateX(-50%) translateY(0);
  }
`;

const FloatingOniVideo = styled.video`
  width: 100%;
  height: 100%;
  object-fit: contain;
  pointer-events: none;
  filter: drop-shadow(0 8px 18px rgba(0, 0, 0, 0.3));
  user-select: none;
  transform: scaleX(-1);
`;

const FloatingOniBubble = styled.div<{ $show?: boolean }>`
  position: absolute;
  bottom: 84px;
  left: 50%;
  transform: translateX(-50%) ${({ $show }) => ($show ? 'translateY(0)' : 'translateY(4px)')};
  background: rgba(21, 21, 21, 0.82);
  color: #f8f8f7;
  font-size: 11.5px;
  font-weight: 600;
  padding: 5px 12px;
  border-radius: 9999px;
  white-space: nowrap;
  pointer-events: none;
  opacity: ${({ $show }) => ($show ? 1 : 0)};
  transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1), transform 0.22s cubic-bezier(0.16, 1, 0.3, 1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.18);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.25);
  z-index: 25;

  &::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border-width: 4px;
    border-style: solid;
    border-color: rgba(21, 21, 21, 0.82) transparent transparent transparent;
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.82);
    color: #171513;
    border: 1px solid rgba(0, 0, 0, 0.12);

    &::after {
      border-color: rgba(255, 255, 255, 0.82) transparent transparent transparent;
    }
  }

  @media (max-width: 640px) {
    bottom: 66px;
    font-size: 10.5px;
    padding: 4px 10px;
  }
`;

const MiniPlayerContent = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const ExpandButton = styled.button`
  display: flex;
  min-width: 0;
  flex: 1;
  align-items: center;
  gap: 0.75rem;
  text-align: left;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
`;

const ThumbnailImg = styled.img`
  height: 2.75rem;
  width: 2.75rem;
  flex-shrink: 0;
  border-radius: 0.75rem;
  object-fit: cover;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const MetaTextCol = styled.span`
  min-width: 0;
  display: flex;
  flex-direction: column;
`;

const StoryTitle = styled.span`
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--font-hanok);
  font-size: ${typographyRole.bodySm.fontSize};
  font-weight: 600;
  color: ${meok[900]};

  [data-theme='dark'] & {
    color: ${meok[100]};
  }
`;

const StorySubMeta = styled.span`
  display: flex;
  align-items: center;
  font-size: ${typographyRole.caption.fontSize};
  color: ${meok[500]};
  margin-top: 0.125rem;

  [data-theme='dark'] & {
    color: ${meok[400]};
  }

  .category {
    color: ${palette.juhong[600]};
    font-weight: 600;

    [data-theme='dark'] & {
      color: ${palette.juhong[400]};
    }
  }
  .time {
    margin-left: 0.5rem;
  }
`;

const PlayCircleBtn = styled(motion.button)`
  display: flex;
  height: 2.625rem;
  width: 2.625rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background: linear-gradient(135deg, ${palette.juhong[500]} 0%, ${palette.juhong[600]} 100%);
  color: #ffffff;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 14px rgba(255, 85, 0, 0.28);

  [data-theme='dark'] & {
    background: linear-gradient(135deg, ${palette.juhong[500]} 0%, ${palette.juhong[600]} 100%);
    color: #ffffff;
    border: none;
    box-shadow: 0 4px 16px rgba(255, 85, 0, 0.35);
  }
`;

const ScriptOpenBtn = styled.button`
  display: none;
  align-items: center;
  gap: 0.25rem;
  border-radius: 9999px;
  padding: 0.4rem 0.85rem;
  font-size: 0.75rem;
  font-weight: 600;
  background-color: #f0f0ee;
  color: ${meok[800]};
  border: 1px solid rgba(0, 0, 0, 0.06);
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: #e5e5e3;
    transform: translateY(-1px);
  }

  [data-theme='dark'] & {
    background-color: rgba(255, 255, 255, 0.08);
    color: ${meok[200]};
    border: 1px solid rgba(255, 255, 255, 0.1);

    &:hover {
      background-color: rgba(255, 255, 255, 0.14);
    }
  }

  @media (min-width: 640px) {
    display: flex;
  }
`;

const ProgressSlot = styled.div`
  position: absolute;
  bottom: 0.375rem;
  left: 1rem;
  right: 1rem;

  @media (min-width: 640px) {
    left: 1.25rem;
    right: 1.25rem;
  }
`;

const ProgressTrack = styled.div`
  height: 3px;
  width: 100%;
  overflow: hidden;
  border-radius: 9999px;
  background-color: rgba(0, 0, 0, 0.08);

  [data-theme='dark'] & {
    background-color: rgba(255, 255, 255, 0.20);
  }
`;

const ProgressFill = styled.div<{ $width: number }>`
  height: 100%;
  border-radius: 9999px;
  background: linear-gradient(90deg, ${palette.juhong[300]} 0%, ${palette.juhong[500]} 100%);
  transition: width 0.25s linear;
  width: ${({ $width }) => $width}%;
`;

const MiniHeartBtn = styled(motion.button)<{ $saved: boolean }>`
  display: inline-flex;
  width: 2.25rem;
  height: 2.25rem;
  flex-shrink: 0;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  cursor: pointer;
  color: ${({ $saved }) => ($saved ? 'var(--color-action-secondary)' : meok[600])};
  background: ${({ $saved }) => ($saved ? 'var(--color-action-secondary-bg)' : 'transparent')};
  border: none;
  transition: background 0.15s ease, color 0.15s ease;

  &:hover {
    background: ${({ $saved }) => ($saved ? 'var(--color-action-secondary-subtle)' : 'rgba(0, 0, 0, 0.05)')};
  }

  [data-theme='dark'] & {
    color: ${({ $saved }) => ($saved ? 'var(--color-action-secondary)' : meok[400])};
    background: ${({ $saved }) => ($saved ? 'var(--color-action-secondary-bg)' : 'transparent')};

    &:hover {
      background: ${({ $saved }) => ($saved ? 'var(--color-action-secondary-subtle)' : 'rgba(255, 255, 255, 0.08)')};
    }
  }
`;

interface FloatingPlayerProps {
  story: { title: string; audioTitle?: string | null; imageUrl: string | null; category: string };
  currentTime: number;
  duration: number;
  isPlaying: boolean;
  isSaved: boolean;
  audioProgress: number;
  showOniBubble: boolean;
  useStillImage: boolean;
  onToggleBubble: () => void;
  onVideoError: () => void;
  onExpand: () => void;
  onTogglePlayback: () => void;
  onToggleSaved: () => void;
  onOpenTranscript: () => void;
}

export function FloatingPlayer({
  story, currentTime, duration, isPlaying, isSaved, audioProgress, showOniBubble, useStillImage,
  onToggleBubble, onVideoError, onExpand, onTogglePlayback, onToggleSaved, onOpenTranscript,
}: FloatingPlayerProps) {
  const english = useLocale() === 'en';
  return (
    <FloatingBarContainer
      key="mini-player-floating-bar"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 18 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
    >
      <FloatingOniSeat
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleBubble();
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.94 }}
        title="소리를 듣는 온이"
        aria-label="소리를 듣는 온이"
      >
        <FloatingOniBubble className="floating-oni-bubble" $show={showOniBubble}>
          {isPlaying ? '이야기에 귀 기울이는 중이에요' : '고즈넉한 한옥의 소리를 들려드릴게요'}
        </FloatingOniBubble>
        {useStillImage ? (
          <img src="/images/character/Oni_listen_no_bg.png" alt="" style={{ width: '100%', height: '100%', objectFit: 'contain', filter: 'drop-shadow(0 8px 18px rgba(0, 0, 0, 0.3))', transform: 'scaleX(-1)' }} />
        ) : (
          <FloatingOniVideo autoPlay loop muted playsInline preload="auto" onError={onVideoError}>
            <source src={ONI_LISTEN_SRC} type="video/webm" onError={onVideoError} />
          </FloatingOniVideo>
        )}
      </FloatingOniSeat>

      <MiniPlayerContent>
        <ExpandButton type="button" onClick={onExpand}>
          <ThumbnailImg decoding="async" src={story.imageUrl || FALLBACK_IMAGE} alt="" />
          <MetaTextCol>
            <StoryTitle>{story.audioTitle || story.title}</StoryTitle>
            <StorySubMeta>
              <span className="category">{story.category}</span>
              <span className="time">{formatTime(currentTime)} / {formatTime(duration)}</span>
            </StorySubMeta>
          </MetaTextCol>
        </ExpandButton>

        <PlayCircleBtn
          type="button"
          whileTap={{ scale: 0.92 }}
          whileHover={{ scale: 1.06 }}
          onClick={onTogglePlayback}
          aria-label={isPlaying ? '일시정지' : '재생'}
        >
          <PlayPauseIcon isPlaying={isPlaying} />
        </PlayCircleBtn>
        <MiniHeartBtn
          type="button"
          $saved={isSaved}
          whileTap={{ scale: 0.88 }}
          onClick={(e) => { e.stopPropagation(); onToggleSaved(); }}
          aria-label={isSaved ? '마음에 담은 소리에서 제거' : '마음에 담기'}
          title={isSaved ? '마음에 담음' : '마음에 담기'}
        >
          <HugeiconsIcon icon={HeartIcon} size={16} strokeWidth={2.2} fill={isSaved ? 'currentColor' : 'none'} />
        </MiniHeartBtn>
        <ScriptOpenBtn
          type="button"
          onClick={onOpenTranscript}
        >
          {english ? 'Transcript' : '대본 보기'}
        </ScriptOpenBtn>
      </MiniPlayerContent>

      {}
      <ProgressSlot>
        <ProgressTrack>
          <ProgressFill $width={audioProgress} />
        </ProgressTrack>
      </ProgressSlot>
    </FloatingBarContainer>
  );
}
