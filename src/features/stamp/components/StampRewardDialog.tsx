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
  padding: 22px 16px;
  max-width: 100vw; min-height: 504px;
  border: 0;
  border-radius: var(--radius-2xl);
  color: var(--color-text-primary);
  background: var(--color-bg-card);

  &::backdrop { background: rgb(24 38 46 / 55%); }
  h2 { margin: 0 0 8px; font-size: 22px; font-weight:700; }
  p { margin: 0 0 16px; color: var(--color-text-secondary); }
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
  border-radius: var(--radius-lg);
  background: ${({ $available }) => $available ? 'var(--color-action-primary-bg)' : 'var(--color-bg-surface)'};

  small { display: block; margin-bottom: 3px; color: var(--color-text-secondary); }
  button { grid-column: 2; justify-self: start; }
  > button:first-of-type { padding:0; background:transparent; text-align:left; width:100%; }
  small { font-size:14px; font-weight:700; }
  strong { font-size:17px; }
`;

const Thumbnail = styled.span`
  display: grid;
  place-items: center;
  border-radius: var(--radius-md);
  width: 56px;
  height: 56px;
  overflow: hidden;
  img { object-fit: cover; }
  background: var(--color-border-subtle);
  font-size: 24px;
`;

const Action = styled.button<{ $primary?: boolean }>`
  padding: 10px 14px;
  min-height: 52px;
  width:100%; margin-top:8px;
  border: 0;
  border-radius: var(--radius-md);
  background: ${({ $primary }) => $primary ? 'var(--color-action-primary-fill)' : 'var(--color-bg-card)'};
  color: ${({ $primary }) => $primary ? '#ffffff' : 'var(--color-text-primary)'};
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
        ? <Image src={src} alt="" width={56} height={56} onError={() => setFailed(src)} />
        : '🎁'}
    </Thumbnail>
  );
}

function renderRewardStatus(reward: StampReward, visitDays: number): string {
  if (reward.state === 'LOCKED') return `${Math.max(0, reward.requiredDays - visitDays)}일 남음`;
  if (reward.state === 'AVAILABLE') return '받을 수 있어요';
  return reward.equipped ? '적용 중' : '보유 중';
}

export function StampRewardDialog({ rewards, onClose, onClaimStart }: {
  onClaimStart?: () => void;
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
  const [preview, setPreview] = useState<StampRewardCode | null>(null);
  const [received, setReceived] = useState<StampRewardCode | null>(null);
  const unlocked = progress?.rewards.find(reward => reward.code === pendingGift && reward.state === 'AVAILABLE')
    ?? progress?.rewards.find(reward => reward.state === 'AVAILABLE');
  const focused = progress?.rewards.find(reward => reward.code === (received ?? preview));
  const claim = async (reward: StampReward) => {
    onClaimStart?.();
    if (await rewards.claim(reward)) setReceived(reward.code);
  };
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
      {focused ? <div style={{ textAlign: 'center' }}>
        <Image src={focused.code === 'smile_profile' ? '/images/stamps/smile-oni.png' :
          focused.code === 'hanok_cover' ? '/images/stamps/cover.png' : '/images/stamps/postcard.png'}
          alt="" width={focused.code === 'smile_profile' ? 168 : 300} height={168}
          style={{ margin: '0 auto 12px', height: 168, objectFit: 'cover', borderRadius: 16 }} />
        <h2 id="stamp-reward-title">{received ? focused.code === 'smile_profile' ? '눈웃음온이를 적용했어요' :
          focused.slot === 'POSTCARD' ? '여행 엽서를 보관했어요' : '한옥마을 표지를 적용했어요' : STAMP_REWARD_NAMES[focused.code]}</h2>
        <p>{received ? focused.code === 'smile_profile' ? '다음 선물은 90일 한옥마을 표지예요.' : '내 선물함에서 다시 볼 수 있어요.'
          : `${focused.requiredDays}일　·　${renderRewardStatus(focused, progress?.visitDays ?? 0)}`}</p>
        {!received && focused.state === 'AVAILABLE' && <Action $primary disabled={writing} onClick={() => void claim(focused)}>
          {focused.slot === 'POSTCARD' ? '받고 여행 기록에 보관' : focused.slot === 'PROFILE' ? '받고 프로필에 적용' : '받고 표지로 사용'}
        </Action>}
        {!received && focused.state === 'CLAIMED' && focused.slot !== 'POSTCARD' && <Action $primary disabled={writing}
          onClick={() => { if (focused.slot !== 'POSTCARD') void selectEquipment(focused.slot, focused); }}>
          {focused.equipped ? '기본값 복원' : '적용하기'}
        </Action>}
        {received ? <Action $primary onClick={dismiss}>수결첩으로 돌아가기</Action> : <Action onClick={() => setPreview(null)}>함께한 날의 선물로</Action>}
      </div> : <>
        <h2 id="stamp-reward-title">{unlocked ? `${unlocked.requiredDays}일 선물이 열렸어요` :
          progress && daysUntilNextReward(progress) === 1 ? '하루 더 함께하면 받아요' : '함께한 날의 선물'}</h2>
        {progress && <>
          <p>로그인하고 찾아오면 하루 한 번 쌓여요. 쉬어도 사라지지 않아요.</p>
          <Gifts>
            {progress.rewards.map(reward => (
              <Gift key={reward.code} $available={reward.state === 'AVAILABLE' || reward === progress.rewards[0]}>
                <RewardThumbnail code={reward.code} />
                <Action onClick={() => setPreview(reward.code)}>
                  <small>{reward.requiredDays}일　·　{renderRewardStatus(reward, progress.visitDays)}{reward.state === 'LOCKED' && '　·　미리보기'}</small>
                  <strong>{STAMP_REWARD_NAMES[reward.code]}　›</strong>
                </Action>
              </Gift>
            ))}
          </Gifts>
          {unlocked ? <>
            <Action $primary disabled={writing} onClick={() => unlocked.slot === 'PROFILE' ? void claim(unlocked) : setPreview(unlocked.code)}>
              {unlocked.slot === 'PROFILE' ? '받고 프로필에 적용' : '선물 받기'}
            </Action>
            <Action onClick={dismiss}>나중에 받기</Action>
          </> : <Action $primary onClick={dismiss}>수결첩으로 돌아가기</Action>}
        </>}
      </>}
      {loading && <p role="status">선물을 불러오는 중이에요.</p>}
      {error && (
        <>
          <p role="alert">선물 상태를 확인할 수 없어요.</p>
          <Action type="button" onClick={() => void rewards.refresh()}>다시 시도하기</Action>
        </>
      )}
      {!progress && <Action type="button" onClick={dismiss}>닫기</Action>}
    </Dialog>
  );
}
