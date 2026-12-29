'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import styled from '@emotion/styled';
import type { StampReward, StampRewardCode, EquipableStampRewardSlot } from '../domain/models';
import { daysUntilNextReward } from '../domain/rewardRules';
import { getStampRewardArtwork } from '../presentation/stampArtwork';
import type { useStampRewards } from '../presentation/useStampRewards';

const Dialog = styled.dialog`
  width: min(420px, calc(100vw - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 22px;
  border: 0;
  border-radius: 22px;
  color: #18262e;
  background: #fff;

  &::backdrop { background: rgb(24 38 46 / 55%); }
  h2 { margin: 0 0 8px; font-size: 24px; }
  p { margin: 0 0 16px; color: #50616a; }
`;

const Gifts = styled.ul`
  display: grid;
  gap: 9px;
  padding: 0;
  margin: 16px 0;
  list-style: none;
`;

const Gift = styled.li<{ $available: boolean }>`
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  align-items: center;
  gap: 8px 14px;
  padding: 10px;
  border-radius: 14px;
  background: ${({ $available }) => $available ? '#e9f8ee' : '#f5f5f4'};

  small { display: block; margin-bottom: 3px; color: #50616a; }
  button { grid-column: 2; justify-self: start; }
`;

const Thumbnail = styled.span`
  display: grid;
  place-items: center;
  border-radius: 9px;
  width: 56px;
  height: 56px;
  background: #e5e5e3;
  font-size: 24px;
`;

const Action = styled.button<{ $primary?: boolean }>`
  padding: 10px 14px;
  min-height: 42px;
  border: 0;
  border-radius: 10px;
  background: ${({ $primary }) => $primary ? '#03ca60' : '#f5f5f4'};
  color: #18262e;
  font: inherit;
  font-weight: 700;
  cursor: pointer;
  &:disabled { opacity: 0.6; cursor: wait; }
`;

export const STAMP_REWARD_NAMES: Record<StampRewardCode, string> = {
  smile_profile: '눈웃음온이 프로필',
  hanok_cover: '한옥마을 수결첩 표지',
  travel_postcard: '온이의 풍류 여행 엽서',
};

function RewardThumbnail({ code }: { code: StampRewardCode }) {
  const src = getStampRewardArtwork(code);
  const [failed, setFailed] = useState<string | null>(null);
  return (
    <Thumbnail aria-hidden="true">
      {src && src !== failed
        ? <Image src={src} alt="" width={56} height={56} unoptimized onError={() => setFailed(src)} />
        : '🎁'}
    </Thumbnail>
  );
}

function renderRewardStatus(reward: StampReward, visitDays: number): string {
  if (reward.state === 'LOCKED') return `${Math.max(0, reward.requiredDays - visitDays)}일 남음`;
  if (reward.state === 'AVAILABLE') return '받을 수 있어요';
  return reward.equipped ? '적용 중' : '보유 중';
}

export function StampRewardDialog({ rewards, onClose }: {
  rewards: ReturnType<typeof useStampRewards>;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => element?.close();
  }, []);

  const { progress, pendingGift, loading, writing, error } = rewards;
  const unlocked = progress?.rewards.find((reward) => reward.code === pendingGift && reward.state === 'AVAILABLE');
  const selectEquipment = (slot: EquipableStampRewardSlot, reward: StampReward) => (
    rewards.setEquipment(slot, reward.equipped ? null : reward.code)
  );
  const dismiss = () => {
    dialog.current?.close();
    onClose();
  };

  return (
    <Dialog ref={dialog} aria-labelledby="stamp-reward-title" onCancel={(event) => {
      event.preventDefault();
      dismiss();
    }}>
      <h2 id="stamp-reward-title">{unlocked ? `${unlocked.requiredDays}일 선물이 열렸어요` : '방문 선물함'}</h2>
      {progress && (
        <>
          <p>
            누적 {progress.visitDays}일 · {progress.creditedToday ? '오늘 적립 완료' : '오늘 적립 전'}
            {daysUntilNextReward(progress) > 0 && ` · 다음 목표까지 ${daysUntilNextReward(progress)}일`}
          </p>
          <Gifts>
            {progress.rewards.map((reward) => (
              <Gift key={reward.code} $available={reward.state === 'AVAILABLE'}>
                <RewardThumbnail code={reward.code} />
                <div>
                  <small>{reward.requiredDays}일 · {renderRewardStatus(reward, progress.visitDays)}</small>
                  <strong>{STAMP_REWARD_NAMES[reward.code]}</strong>
                </div>
                {reward.state === 'AVAILABLE' && (
                  <Action $primary type="button" disabled={writing} onClick={() => void rewards.claim(reward)}>
                    {reward.slot === 'POSTCARD' ? '받고 보관하기' : '받고 적용하기'}
                  </Action>
                )}
                {reward.state === 'CLAIMED' && reward.slot !== 'POSTCARD' && (
                  <Action type="button" disabled={writing} onClick={() => {
                    if (reward.slot !== 'POSTCARD') void selectEquipment(reward.slot, reward);
                  }}>
                    {reward.equipped ? '기본값 복원' : '적용하기'}
                  </Action>
                )}
              </Gift>
            ))}
          </Gifts>
        </>
      )}
      {loading && <p role="status">선물을 불러오는 중이에요.</p>}
      {error && (
        <>
          <p role="alert">선물 상태를 확인할 수 없어요.</p>
          <Action type="button" onClick={() => void rewards.refresh()}>다시 시도하기</Action>
        </>
      )}
      <Action type="button" onClick={dismiss}>{unlocked ? '나중에 받기' : '닫기'}</Action>
    </Dialog>
  );
}
