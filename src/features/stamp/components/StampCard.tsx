'use client';

import Image from 'next/image';
import styled from '@emotion/styled';
import type { CollectedStamp, StampDef } from '../types';
import { stampAudio } from '../utils/sound';
import { getStampArtwork, getStampDisplayName } from '../presentation/stampArtwork';

interface StampCardProps {
  stamp: StampDef;
  collected?: CollectedStamp;
  onClick: () => void;
}

const CardButton = styled.button`
  width: 132px;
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
  }

  @media (max-width: 560px) {
    width: 100%;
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

const ArtworkWrap = styled.span`
  position: relative;
  width: 76px;
  height: 76px;
  overflow: hidden;
  border-radius: 50%;
`;

const Artwork = styled(Image)`
  object-fit: contain;
  user-select: none;
`;

const SealFallback = styled.span<{ $unlocked: boolean }>`
  font-family: var(--font-traditional);
  font-size: 24px;
  font-weight: 700;
  color: ${({ $unlocked }) => ($unlocked ? '#18262e' : '#8f9998')};
`;

const StampName = styled.span`
  margin-top: 12px;
  color: #18262e;
  font-size: 16px;
  font-weight: 700;
  line-height: 23px;
  letter-spacing: -0.03em;
  word-break: keep-all;
`;

const Status = styled.span<{ $unlocked: boolean }>`
  margin-top: 4px;
  color: ${({ $unlocked }) => ($unlocked ? '#008747' : '#50616a')};
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  letter-spacing: -0.03em;
`;

export default function StampCard({ stamp, collected, onClick }: StampCardProps) {
  const isUnlocked = Boolean(collected);
  const isChallenge = stamp.id === 'stamp_night_hanok' && !isUnlocked;
  const artwork = getStampArtwork(stamp.id);
  const displayName = getStampDisplayName(stamp.id, stamp.name);

  const handleActivate = () => {
    stampAudio.playMapClickSound();
    onClick();
  };

  return (
    <CardButton
      type="button"
      onClick={handleActivate}
      aria-label={`${displayName} — ${isUnlocked ? '획득 완료' : isChallenge ? '도전하기' : '미획득'}`}
    >
      <SealFrame
        $unlocked={isUnlocked}
        $challenge={isChallenge}
        $color={stamp.color}
      >
        <ArtworkWrap>
          {artwork ? (
            <Artwork
              src={isUnlocked ? artwork.colorSrc : artwork.graySrc}
              alt=""
              fill
              sizes="76px"
            />
          ) : (
            <SealFallback $unlocked={isUnlocked}>{stamp.sealText}</SealFallback>
          )}
        </ArtworkWrap>
      </SealFrame>
      <StampName>{displayName}</StampName>
      <Status $unlocked={isUnlocked}>
        {isUnlocked ? '획득 완료' : isChallenge ? '도전하기  ›' : '미획득'}
      </Status>
    </CardButton>
  );
}
