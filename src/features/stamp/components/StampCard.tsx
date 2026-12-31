'use client';

import { useLocale } from 'next-intl';
import { StampArtwork } from './StampArtwork';
import styled from '@emotion/styled';
import type { CollectedStamp, StampDef } from '../types';
import { stampAudio } from '../utils/sound';
import { compactStampName, safeStampColor } from '../presentation/stampArtwork';

interface StampCardProps {
  stamp: StampDef;
  bookArtwork?: boolean;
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
  color: var(--color-text-primary);
  font: inherit;
  cursor: pointer;
  border-radius: 16px;
  transition: background-color 160ms ease, transform 160ms ease;

  &:hover {
    background: var(--color-bg-surface);
    transform: translateY(-2px);
  }

  &:focus-visible {
    outline: 2px solid var(--color-action-primary);
    outline-offset: 2px;
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover { transform: none; }
  }

  @media (max-width: 1120px) {
    min-height: 95px;
    padding: 1px 0 4px;
    & > :first-child { width: 58.48px; height: 58.48px; flex-basis: 58.48px; }
    & > :first-child > span img { width: 51.68px; height: 51.68px; }
    & > :first-child > span { width: 51.68px; height: 51.68px; }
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
        : '1.5px dashed var(--color-border-default)'};
  background: ${({ $unlocked, $challenge }) =>
    $unlocked ? 'color-mix(in srgb, #ff8840 8%, var(--color-bg-card))' : $challenge ? 'color-mix(in srgb, #6743c3 12%, var(--color-bg-card))' : 'var(--color-bg-surface)'};
`;

const ArtworkWrap = styled.span<{ $unlocked: boolean }>`
  position: relative;
  width: 76px;
  height: 76px;
  display: grid;
  place-items: center;
  overflow: hidden;
  border-radius: 50%;

  img {
    width: 100%; height: 100%; object-fit: contain;
    user-select: none;
    opacity: ${({ $unlocked }) => ($unlocked ? 1 : 0.4)};
  }
`;

const StampName = styled.span`
  margin-top: 15px;
  color: var(--color-text-primary);
  font-size: 16px;
  font-weight: 700;
  line-height: 23px;
  letter-spacing: -0.03em;
  word-break: keep-all;
  @media (max-width: 1120px) { margin-top: 6px; font-size: 14px; line-height: 20px; }
  @media (max-width: 360px) { font-size: 12px; }
`;

const Status = styled.span<{ $unlocked: boolean }>`
  margin-top: 6px;
  color: ${({ $unlocked }) => ($unlocked ? 'var(--color-action-primary-text)' : 'var(--color-text-secondary)')};
  font-size: 14px;
  font-weight: 500;
  line-height: 20px;
  letter-spacing: -0.03em;
  @media (max-width: 1120px) { display: none; }
`;

export default function StampCard({ stamp, bookArtwork, collected, onClick, personalStateLocked = false }: StampCardProps) {
  const english = useLocale() === 'en';
  const isUnlocked = Boolean(collected);
  const isChallenge = stamp.id === 'stamp_night_hanok' && !isUnlocked;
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
      aria-label={`${displayName} — ${personalStateLocked ? '로그인 후 획득 상태 확인' : isUnlocked ? (english ? 'Collected' : '획득 완료') : isChallenge ? '도전하기' : (english ? 'Not collected' : '미획득')}`}
    >
      <SealFrame
        $unlocked={isUnlocked}
        $challenge={isChallenge}
        $color={color}
        aria-hidden="true"
      >
        <ArtworkWrap $unlocked={isUnlocked || isChallenge}>
          <StampArtwork stamp={stamp} color={bookArtwork || isUnlocked} size={76} />
        </ArtworkWrap>
      </SealFrame>
      <StampName>{english ? ({'북촌':'Bukchon','은평':'Eunpyeong','전주':'Jeonju','달빛 야행인':'Moonlight Walker','수원':'Suwon','강릉':'Gangneung','아산':'Asan','구례':'Gurye','안동':'Andong','경주':'Gyeongju','제주':'Jeju','팔도어보':'Eight Provinces'} as Record<string,string>)[compactStampName(stamp.id, displayName)] ?? displayName : compactStampName(stamp.id, displayName)}</StampName>
      <Status $unlocked={isUnlocked}>
        {personalStateLocked ? (english ? 'Log in to check' : '로그인 후 확인') : isUnlocked ? (english ? 'Collected' : '획득 완료') : isChallenge ? (english ? 'Try it  ›' : '도전하기  ›') : (english ? 'Not collected' : '미획득')}
      </Status>
    </CardButton>
  );
}
