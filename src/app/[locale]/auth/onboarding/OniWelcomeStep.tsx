'use client';

import React, { useCallback, useEffect, useState } from 'react';
import styled from '@emotion/styled';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useOnmaruTheme } from '@/design-system/ThemeProvider';
import type { OnmaruTheme } from '@/design-system/tokens';
import { OniAvatar } from '@/features/profile/OniAvatar';
import type { BackgroundId, CharacterId } from '@/features/profile';

interface OniWelcomeStepProps {
  nickname: string;
  characterId: CharacterId;
  backgroundId: BackgroundId;
  onFinish: () => void;
}

interface WelcomeSlide {
  id: string;
  characterId: CharacterId;
  title: string;
  description: string;
}

const WelcomeShell = styled.section`
  width: 100%;
  max-width: 460px;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 40px 32px 32px;
  border-radius: 20px;
  border: 1px solid ${({ theme }) => (theme as OnmaruTheme).colors?.border?.subtle ?? '#f0f0f0'};
  background: ${({ theme }) => (theme as OnmaruTheme).colors?.bg?.card ?? '#ffffff'};
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

  @media (max-width: 640px) {
    padding: 32px 20px 24px;
    border-radius: 16px;
  }
`;

const SlideStage = styled.div`
  width: 100%;
  min-height: 272px;
  display: flex;
  align-items: center;
  justify-content: center;
`;

const SlideContent = styled(motion.div)`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 24px;
`;

const TextGroup = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  max-width: 340px;
`;

const Title = styled.h1`
  font-size: 24px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.025em;
  color: ${({ theme }) => (theme as OnmaruTheme).colors?.text?.primary ?? '#191f28'};
  margin: 0;
  word-break: keep-all;
`;

const Description = styled.p`
  font-size: 16px;
  line-height: 1.6;
  color: ${({ theme }) => (theme as OnmaruTheme).colors?.text?.secondary ?? '#4e5968'};
  margin: 0;
  word-break: keep-all;
`;

const AvatarFrame = styled(motion.div)`
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  border: 1px solid ${({ theme }) => (theme as OnmaruTheme).colors?.border?.subtle ?? '#f0f0f0'};
`;

const ProgressDots = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin: 28px 0 24px;
`;

const DotButton = styled.button<{ active: boolean }>`
  width: ${({ active }) => (active ? '20px' : '8px')};
  height: 8px;
  padding: 0;
  border: none;
  border-radius: 999px;
  background: ${({ active, theme }) =>
    active
      ? ((theme as OnmaruTheme).colors?.action?.primary ?? '#FF5500')
      : ((theme as OnmaruTheme).colors?.border?.default ?? '#b0b8c1')};
  cursor: pointer;
  transition: width 0.2s ease, background 0.2s ease;

  &:focus-visible {
    outline: 2px solid ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primary ?? '#FF5500'};
    outline-offset: 2px;
  }
`;

const Actions = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
`;

const PrimaryButton = styled.button`
  width: 100%;
  height: 52px;
  border-radius: 12px;
  border: none;
  background: ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primaryFill ?? '#CC4300'};
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.16s ease, transform 0.12s ease;

  &:hover {
    background: ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primaryFillHover ?? '#A33600'};
    transform: translateY(-1px);
  }
  &:active {
    background: ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primaryFillHover ?? '#A33600'};
    transform: scale(0.99);
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primary ?? '#FF5500'};
    outline-offset: 2px;
  }
`;

const SkipButton = styled.button<{ hiddenSlot?: boolean }>`
  height: 36px;
  padding: 0 12px;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: ${({ theme }) => (theme as OnmaruTheme).colors?.text?.secondary ?? '#4e5968'};
  font-size: 14px;
  font-weight: 500;
  cursor: ${({ hiddenSlot }) => (hiddenSlot ? 'default' : 'pointer')};
  visibility: ${({ hiddenSlot }) => (hiddenSlot ? 'hidden' : 'visible')};
  transition: color 0.15s ease;

  &:hover {
    color: ${({ theme }) => (theme as OnmaruTheme).colors?.text?.primary ?? '#191f28'};
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primary ?? '#FF5500'};
    outline-offset: 2px;
  }
`;

export function OniWelcomeStep({
  nickname,
  characterId,
  backgroundId,
  onFinish,
}: OniWelcomeStepProps) {
  useOnmaruTheme();
  const prefersReducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  const slides: WelcomeSlide[] = [
    {
      id: 'greet',
      characterId,
      title: `${nickname}님, 반가워요!`,
      description: '온마루에 오신 걸 환영해요. 이제 온이와 함께 한옥의 매력을 둘러봐요.',
    },
    {
      id: 'explore',
      characterId: 'CHARACTER_10',
      title: '지도로 찾고, 3D로 만나는 한옥',
      description: '전국 한옥을 지도에서 찾고, 기단부터 기와까지 입체로 체험해보세요.',
    },
    {
      id: 'sound',
      characterId: 'CHARACTER_05',
      title: '한옥의 소리와 나만의 여정',
      description: '처마 끝 빗소리에 쉬어가고, 마음에 든 한옥은 여정에 담아두세요.',
    },
  ];

  const current = slides[index];
  const isLast = index === slides.length - 1;

  const handleNext = useCallback(() => {
    if (isLast) {
      onFinish();
      return;
    }
    setIndex((prev) => prev + 1);
  }, [isLast, onFinish]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setIndex((prev) => Math.min(prev + 1, slides.length - 1));
      } else if (e.key === 'ArrowLeft') {
        setIndex((prev) => Math.max(prev - 1, 0));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [slides.length]);

  return (
    <WelcomeShell aria-label="온마루 환영 안내">
      <SlideStage>
        <AnimatePresence mode="wait">
          <SlideContent
            key={current.id}
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.2, ease: 'easeOut' }}
          >
            <TextGroup>
              <Title>{current.title}</Title>
              <Description>{current.description}</Description>
            </TextGroup>

            <AvatarFrame
              initial={prefersReducedMotion ? undefined : { scale: 0.96 }}
              animate={prefersReducedMotion ? undefined : { scale: 1 }}
              transition={{ duration: 0.24, ease: 'easeOut' }}
            >
              <OniAvatar
                characterId={current.characterId}
                backgroundId={backgroundId}
                size={128}
              />
            </AvatarFrame>
          </SlideContent>
        </AnimatePresence>
      </SlideStage>

      <ProgressDots role="tablist" aria-label="온보딩 단계">
        {slides.map((slide, idx) => (
          <DotButton
            key={slide.id}
            type="button"
            role="tab"
            aria-selected={idx === index}
            aria-label={slide.title}
            active={idx === index}
            onClick={() => setIndex(idx)}
          />
        ))}
      </ProgressDots>

      <Actions>
        <PrimaryButton type="button" onClick={handleNext}>
          {isLast ? '온마루 둘러보기' : '다음'}
        </PrimaryButton>
        <SkipButton
          type="button"
          hiddenSlot={isLast}
          tabIndex={isLast ? -1 : 0}
          aria-hidden={isLast}
          onClick={onFinish}
        >
          건너뛰기
        </SkipButton>
      </Actions>
    </WelcomeShell>
  );
}
