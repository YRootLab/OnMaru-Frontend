import React from 'react';
import styled from '@emotion/styled';
import { motion } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import { PlayIcon, PauseIcon, RotateCcwIcon, RotateCwIcon } from '@hugeicons/core-free-icons';
import { meok, surface, palette } from '@/design-system/tokens';

export const formatTime = (seconds: number) =>
  `${Math.floor(Math.max(0, seconds || 0) / 60)}:${String(Math.floor(Math.max(0, seconds || 0) % 60)).padStart(2, '0')}`;

export function PlayPauseIcon({ isPlaying, size = 16 }: { isPlaying: boolean; size?: number }) {
  return isPlaying ? <HugeiconsIcon icon={PauseIcon} size={size} strokeWidth={2.5} /> : <HugeiconsIcon icon={PlayIcon} size={size} fill="currentColor" style={{ marginLeft: 2 }} />;
}

const WaveformBar = styled(motion.span)<{ $delay: number }>`
  display: inline-block;
  width: 3px;
  border-radius: 9999px;
  background-color: ${palette.juhong[400]};
`;

export const LiveAudioVisualizer: React.FC<{ isPlaying: boolean }> = ({ isPlaying }) => {
  const bars = [0.4, 0.9, 0.6, 1.0, 0.5];
  if (!isPlaying) return null;
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', height: '16px' }}>
      {bars.map((height, i) => (
        <WaveformBar
          key={i}
          $delay={i * 0.12}
          animate={{
            height: ['4px', `${Math.max(8, height * 16)}px`, '4px'],
          }}
          transition={{
            duration: 0.8,
            repeat: Infinity,
            delay: i * 0.14,
            ease: 'easeInOut',
          }}
        />
      ))}
    </div>
  );
};

const AudioControlSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex-shrink: 0;
  padding-top: 0.25rem;
  border-top: none;

  [data-theme='dark'] & {
    border-top: none;
  }
`;

const SliderWrap = styled.div`
  width: 65%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
`;

const CustomSliderContainer = styled.div<{ $progress?: number }>`
  position: relative;
  width: 100%;
  padding: 0.2rem 0;

  &::before,
  &::after {
    content: '';
    position: absolute;
    left: 0;
    top: 50%;
    height: 5px;
    border-radius: 9999px;
    transform: translateY(-50%);
    pointer-events: none;
  }

  &::before {
    width: 100%;
    background: #e5e5e3;

    [data-theme='dark'] & {
      background: rgba(255, 255, 255, 0.24);
    }
  }

  &::after {
    width: ${({ $progress = 0 }) => `calc(7.5px + (100% - 15px) * ${$progress / 100})`};
    background: linear-gradient(90deg, ${palette.cheongrok[400]}, ${palette.cheongrok[500]});
    transition: width 0.25s linear;
  }

  @media (prefers-reduced-motion: reduce) {
    &::after { transition: none; }
  }

  input[type='range'] {
    -webkit-appearance: none;
    appearance: none;
    position: relative;
    z-index: 1;
    display: block;
    margin: 0;
    width: 100%;
    height: 5px;
    border-radius: 9999px;
    background: transparent;
    outline: none;
    cursor: pointer;

    &:focus-visible {
      outline: 2px solid ${palette.cheongrok[500]};
      outline-offset: 6px;
    }

    &::-webkit-slider-thumb {
      -webkit-appearance: none;
      appearance: none;
      width: 15px;
      height: 15px;
      opacity: 0;
      cursor: grab;

      &:active {
        cursor: grabbing;
      }
    }

    &::-moz-range-thumb {
      width: 15px;
      height: 15px;
      opacity: 0;
      border: 0;
      cursor: grab;
    }
  }
`;

const SliderVisualThumb = styled.span<{ $progress: number }>`
  position: absolute;
  top: 50%;
  left: ${({ $progress }) => `calc(7.5px + (100% - 15px) * ${$progress / 100})`};
  z-index: 2;
  width: 15px;
  height: 15px;
  border: 2.5px solid ${palette.cheongrok[500]};
  border-radius: 50%;
  background: #ffffff;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2), 0 0 10px rgba(11, 155, 142, 0.4);
  transform: translate(-50%, -50%);
  transition: left 0.25s linear;
  pointer-events: none;

  [data-theme='dark'] & {
    background: ${surface.dark.app};
    border-color: ${palette.cheongrok[400]};
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.5), 0 0 12px rgba(11, 155, 142, 0.5);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
  }
`;

const TimeRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  font-weight: 500;
  color: ${meok[500]};
  margin-top: -0.15rem;

  [data-theme='dark'] & {
    color: ${meok[400]};
  }
`;

const DeckControlsRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 0.25rem;
`;

const DeckCenterCluster = styled.div`
  display: flex;
  align-items: center;
  gap: 1.25rem;
`;

const BigPlayBtn = styled(motion.button)`
  display: flex;
  height: 3.25rem;
  width: 3.25rem;
  align-items: center;
  justify-content: center;
  border-radius: 9999px;
  background: linear-gradient(135deg, ${palette.juhong[700]} 0%, ${palette.juhong[800]} 100%);
  color: #ffffff;
  border: none;
  cursor: pointer;
  box-shadow: 0 4px 16px rgba(255, 85, 0, 0.35);

  [data-theme='dark'] & {
    background: linear-gradient(135deg, ${palette.juhong[700]} 0%, ${palette.juhong[800]} 100%);
    color: #ffffff;
    border: none;
    box-shadow: 0 6px 22px rgba(255, 85, 0, 0.45);
  }
`;

const JumpControlButton = styled(motion.button)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 9999px;
  background: #f0f0ee;
  border: 1px solid rgba(0, 0, 0, 0.04);
  color: ${meok[700]};
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: #e5e5e3;
    color: #171513;
    transform: translateY(-1px);
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: ${meok[300]};

    &:hover {
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
    }
  }

  span {
    font-size: 0.5625rem;
    font-weight: 700;
    margin-top: -2px;
    letter-spacing: -0.02em;
  }
`;

const SpeedChip = styled(motion.button)`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.5rem;
  padding: 0.4rem 0.65rem;
  border-radius: 9999px;
  background: #f0f0ee;
  border: 1px solid rgba(0, 0, 0, 0.04);
  color: ${meok[800]};
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: #e5e5e3;
    color: #171513;
  }

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.07);
    border: 1px solid rgba(255, 255, 255, 0.08);
    color: ${meok[200]};

    &:hover {
      background: rgba(255, 255, 255, 0.14);
      color: #ffffff;
    }
  }
`;

interface TransportProps {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  audioProgress: number;
  setPlaybackRate: (rate: number) => void;
  setIsPlaying: (playing: boolean) => void;
  seekTo: (seconds: number) => void;
}

export function PlayerTransport({
  isPlaying, currentTime, duration, playbackRate, audioProgress, setPlaybackRate, setIsPlaying, seekTo,
}: TransportProps) {
  const cyclePlaybackRate = () => {
    const rates = [1.0, 1.25, 1.5, 2.0];
    const currentIndex = rates.indexOf(playbackRate);
    setPlaybackRate(rates[(currentIndex + 1) % rates.length]);
  };

  return (
    <AudioControlSection>
      <SliderWrap>
        {}
        <CustomSliderContainer $progress={audioProgress}>
          <input
            type="range"
            min={0}
            max={duration || 100}
            step="any"
            value={currentTime}
            onChange={(event) => seekTo(Number(event.target.value))}
            aria-label="오디오 재생 위치 조절"
          />
          <SliderVisualThumb $progress={audioProgress} aria-hidden="true" />
        </CustomSliderContainer>

        {}
        <TimeRow>
          <span>{formatTime(currentTime)}</span>
          <span>{formatTime(duration)}</span>
        </TimeRow>
      </SliderWrap>

      {}
      <DeckControlsRow>
        <SpeedChip
          type="button"
          whileTap={{ scale: 0.92 }}
          onClick={cyclePlaybackRate}
          title="재생 속도 변경"
          aria-label={`재생 속도 ${playbackRate}배`}
        >
          {playbackRate}×
        </SpeedChip>

        <DeckCenterCluster>
          <JumpControlButton
            type="button"
            whileTap={{ scale: 0.92 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => seekTo(Math.max(0, currentTime - 10))}
            title="10초 전으로"
            aria-label="10초 전으로"
          >
            <HugeiconsIcon icon={RotateCcwIcon} size={15} strokeWidth={2.4} />
            <span>10</span>
          </JumpControlButton>

          <BigPlayBtn
            type="button"
            whileTap={{ scale: 0.9 }}
            whileHover={{ scale: 1.06 }}
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? '일시정지' : '재생'}
          >
            <PlayPauseIcon isPlaying={isPlaying} size={20} />
          </BigPlayBtn>

          <JumpControlButton
            type="button"
            whileTap={{ scale: 0.92 }}
            whileHover={{ scale: 1.05 }}
            onClick={() => seekTo(Math.min(duration || currentTime + 10, currentTime + 10))}
            title="10초 후로"
            aria-label="10초 후로"
          >
            <HugeiconsIcon icon={RotateCwIcon} size={15} strokeWidth={2.4} />
            <span>10</span>
          </JumpControlButton>
        </DeckCenterCluster>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', minWidth: '2.5rem' }}>
          <LiveAudioVisualizer isPlaying={isPlaying} />
        </div>
      </DeckControlsRow>
    </AudioControlSection>
  );
}
