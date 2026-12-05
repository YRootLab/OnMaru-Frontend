'use client';

import React, { useState, useEffect } from 'react';
import styled from '@emotion/styled';
import { motion, AnimatePresence } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react'
import { SparklesIcon, Cancel01Icon, CheckmarkCircle01Icon } from '@hugeicons/core-free-icons'
import { useJourneyStore } from '../store/useJourneyStore';
import { surface, ringShadow } from '@/design-system/tokens';

const Overlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(14, 16, 22, 0.78);
  backdrop-filter: blur(14px);
  padding: 12px;
`;

const LoaderCard = styled(motion.div)<{ $isCompleted?: boolean }>`
  width: 100%;
  max-width: 410px;
  max-height: calc(100dvh - 24px);
  overflow-y: auto;
  background: #f8f8f7;
  border-radius: 20px;
  padding: 20px 18px 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  border: none;
  box-shadow: ${ringShadow.light.card};
  position: relative;
  transition: box-shadow 0.3s ease;

  [data-theme='dark'] & {
    background: ${surface.dark.app};
    box-shadow: ${ringShadow.dark.card};
  }

  @media (max-width: 400px) {
    padding: 16px 12px 14px;
    border-radius: 16px;
  }
`;

const CloseButton = styled.button`
  position: absolute;
  top: 14px;
  right: 14px;
  background: transparent;
  border: none;
  box-shadow: none;
  color: #9ca3af;
  cursor: pointer;
  padding: 5px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;

  &:hover {
    color: #191f28;
    background: rgba(0, 0, 0, 0.06);

    [data-theme='dark'] & {
      color: #f3f4f6;
      background: rgba(255, 255, 255, 0.1);
    }
  }
`;

const StepBadge = styled(motion.div)<{ $isCompleted?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: 9999px;
  background: ${({ $isCompleted }) =>
    $isCompleted ? 'rgba(0, 184, 130, 0.12)' : 'rgba(212, 175, 55, 0.12)'};
  border: none;
  box-shadow: ${ringShadow.light.button};
  color: ${({ $isCompleted }) => ($isCompleted ? '#008a60' : '#b8941f')};
  font-size: 11.5px;
  font-weight: 600;
  margin-bottom: 6px;

  [data-theme='dark'] & {
    box-shadow: ${ringShadow.dark.button};
    background: ${({ $isCompleted }) =>
      $isCompleted ? 'rgba(0, 184, 130, 0.18)' : 'rgba(212, 175, 55, 0.16)'};
    color: ${({ $isCompleted }) => ($isCompleted ? '#4ade80' : '#e5c058')};
  }
`;

const Title = styled.h3`
  font-family: var(--font-hanok);
  font-size: 19px;
  font-weight: 500;
  color: #191f28;
  margin: 0 0 2px;
  letter-spacing: -0.02em;

  [data-theme='dark'] & {
    color: #f8f9fa;
  }
`;

const Subtitle = styled.p`
  font-size: 12px;
  color: #6b7280;
  margin: 0 0 10px;

  [data-theme='dark'] & {
    color: #a1a1aa;
  }
`;

const ProgressTrack = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 6px;
  width: 100%;
  margin: 18px 0 8px;
`;

const ProgressStep = styled.div<{ $done: boolean }>`
  padding: 10px 6px;
  border-radius: 10px;
  background: ${({ $done }) => ($done ? '#fff1e8' : '#ececea')};
  color: ${({ $done }) => ($done ? '#a84e27' : '#77736e')};
  font-size: 12px;
  font-weight: 700;
  transition: background-color 180ms ease, color 180ms ease;
`;

const ViewButton = styled.button`
  border: 0;
  border-radius: 999px;
  padding: 10px 18px;
  background: #ff5500;
  color: #fff;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
`;

export default function JourneyAssemblyLoader() {
  const isGenerating = useJourneyStore((s) => s.isGenerating);
  const [userDismissed, setUserDismissed] = useState(false);
  const [hasCompleted, setHasCompleted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);


  useEffect(() => {
    if (isGenerating) {
      setHasStarted(true);
      setHasCompleted(false);
      setUserDismissed(false);
    } else if (hasStarted) {
      setHasCompleted(true);
    }
  }, [isGenerating, hasStarted]);

  const handleClose = () => {
    setUserDismissed(true);
    setHasStarted(false);
  };

  const isVisible = hasStarted && !userDismissed;

  useEffect(() => {
    if (!isVisible) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [isVisible]);

  return (
    <AnimatePresence>
      {isVisible && (
        <Overlay
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <LoaderCard
            $isCompleted={hasCompleted}
            initial={{ scale: 0.92, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 15 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <CloseButton onClick={handleClose} aria-label="닫기">
              <HugeiconsIcon icon={Cancel01Icon} size={16} />
            </CloseButton>

            <StepBadge
              $isCompleted={hasCompleted}
              animate={
                hasCompleted
                  ? {
                      scale: [1, 1.03, 1],
                      transition: { repeat: Infinity, duration: 2.5, ease: 'easeInOut' },
                    }
                  : {}
              }
            >
              {hasCompleted ? (
                <HugeiconsIcon icon={CheckmarkCircle01Icon} size={13} />
              ) : (
                <HugeiconsIcon icon={SparklesIcon} size={12} />
              )}
              <span>
                {hasCompleted
                  ? '여정 생성 완료'
                  : '일정을 만드는 중'}
              </span>
            </StepBadge>

            <Title>{hasCompleted ? '여정이 준비됐어요' : '온이가 여정을 엮고 있어요'}</Title>
            <Subtitle>
              {hasCompleted
                ? '장소를 고른 이유와 함께 차례로 보여드릴게요.'
                : '지역의 분위기와 장소 정보를 맞춰보고 있어요.'}
            </Subtitle>
            <ProgressTrack aria-label="여정 준비 진행 상태">
              <ProgressStep $done={hasCompleted || hasStarted}>요청 이해</ProgressStep>
              <ProgressStep $done={hasCompleted}>장소 확인</ProgressStep>
              <ProgressStep $done={hasCompleted}>이야기 정리</ProgressStep>
            </ProgressTrack>
            {hasCompleted && <ViewButton type="button" onClick={handleClose}>여정 결과 보기</ViewButton>}
          </LoaderCard>
        </Overlay>
      )}
    </AnimatePresence>
  );
}
