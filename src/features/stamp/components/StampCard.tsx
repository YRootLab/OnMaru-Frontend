'use client';

import Image from 'next/image';
import { useState } from 'react';
import styled from '@emotion/styled';
import type { CollectedStamp, StampDef } from '../types';
import { stampAudio } from '../utils/sound';
import { compactStampName, getStampArtwork, safeStampColor } from '../presentation/stampArtwork';

interface StampCardProps {
  stamp: StampDef;
  collected?: CollectedStamp;
  onClick: () => void;
  personalStateLocked?: boolean;
}

const CardButton = styled.button`
  width: 100%;
  min-height: 176px;
  padding: 9px 0 12px;
  display: flex;
  flex-direction: column;
  align-items: center;
  border: 0;
  background: transparent;
  color: #18262e;
  font: inherit;
  cursor: pointer;
  border-radius: 16px;
  transition: background-color 160ms ease, transform 160ms ease;

  &:hover {
    background: #f8f8f7;
    transform: translateY(-2px);
  }

  &:focus-visible {
    outline: 2px solid #03ca60;
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover { transform: none; }
  }

  @media (max-width: 720px) {
    min-height: 116px;
    padding: 0 0 4px;
  }
`;

const SealFrame = styled.span<{ $unlocked: boolean; $challenge: boolean; $color: string }>`
  position: relative;
  width: 86px;
  height: 86px;
  flex: 0 0 86px;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;
  border: ${({ $unlocked, $challenge, $color }) =>
    $unlocked
      ? `3px solid ${$color}`
      : $challenge
        ? '1.5px dashed #765188'
        : '1.5px dashed #a3adac'};
  background: ${({ $unlocked, $challenge }) =>
    $unlocked ? '#fffaf4' : $challenge ? '#f6f0fb' : '#f7f9f9'};
`;

const ArtworkWrap = styled.span<{ $unlocked: boolean }>`
  position: relative;
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;

  img {
    object-fit: contain;
    user-select: none;
    filter: ${({ $unlocked }) => ($unlocked ? 'none' : 'grayscale(1)')};
    opacity: ${({ $unlocked }) => ($unlocked ? 1 : 0.38)};
  }
`;

const SealFallback = styled.span<{ $unlocked: boolean; $ink: string }>`
  font-family: var(--font-traditional);
  font-size: 24px;
  font-weight: 700;
  color: ${({ $ink }) => $ink};
  filter: ${({ $unlocked }) => $unlocked ? 'none' : 'grayscale(1)'};
  opacity: ${({ $unlocked }) => $unlocked ? 1 : 0.65};
`;

const StampName = styled.span`
  margin-top: 12px;
  color: #18262e;
  font-size: 16px;
  font-weight: 700;
  line-height: 23px;
  letter-spacing: -0.03em;
  word-break: keep-all;
  @media (max-width: 720px) { margin-top: 4px; font-size: 14px; }
`;

const Status = styled.span<{ $unlocked: boolean }>`
  margin-top: 4px;
  color: ${({ $unlocked }) => ($unlocked ? '#008747' : '#50616a')};
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  letter-spacing: -0.03em;
  @media (max-width: 720px) { display: none; }
`;

export default function StampCard({ stamp, collected, onClick, personalStateLocked = false }: StampCardProps) {
  const isUnlocked = Boolean(collected);
  const isChallenge = stamp.id === 'stamp_night_hanok' && !isUnlocked;
  const artwork = getStampArtwork(stamp.id);
  const [failedArtwork, setFailedArtwork] = useState<string | null>(null);
  const displayName = stamp.name;
  const color = safeStampColor(stamp.color);

  const handleActivate = () => {
    stampAudio.playMapClickSound();
    onClick();
  };

  return (
    <CardButton
      type="button"
      onClick={handleActivate}
      aria-label={`${displayName} — ${personalStateLocked ? '로그인 후 획득 상태 확인' : isUnlocked ? '획득 완료' : isChallenge ? '도전하기' : '미획득'}`}
    >
      <SealFrame
        $unlocked={isUnlocked}
        $challenge={isChallenge}
        $color={color}
        aria-hidden="true"
      >
        <ArtworkWrap $unlocked={isUnlocked}>
          {artwork && artwork !== failedArtwork ? (
            <Image
              src={artwork}
              alt=""
              fill
              sizes="86px"
              unoptimized
              onError={() => setFailedArtwork(artwork)}
            />
          ) : (
            <SealFallback $unlocked={isUnlocked} $ink={color}>{stamp.sealText}</SealFallback>
          )}
        </ArtworkWrap>
      </SealFrame>
      <StampName>{compactStampName(stamp.id, displayName)}</StampName>
      <Status $unlocked={isUnlocked}>
        {personalStateLocked ? '로그인 후 확인' : isUnlocked ? '획득 완료' : isChallenge ? '도전하기  ›' : '미획득'}
      </Status>
    </CardButton>
  );
}
