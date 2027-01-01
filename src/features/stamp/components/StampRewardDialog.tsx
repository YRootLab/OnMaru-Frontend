'use client';

import { useTranslations as usePageText } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import styled from '@emotion/styled';
import type { StampReward, StampRewardCode, EquipableStampRewardSlot } from '../domain/models';
import { daysUntilNextReward } from '../domain/rewardRules';
import { STAMP_TONE } from './StampBook.styles';
import { getStampRewardArtwork } from '../presentation/stampArtwork';
import type { useStampRewards } from '../presentation/useStampRewards';

const Dialog = styled.dialog`
  ${STAMP_TONE}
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
  background: var(--color-bg-surface);
  box-shadow: ${({ $available }) => $available ? 'inset 0 0 0 1.5px var(--color-action-primary-fill)' : 'none'};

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

export function StampRewardDialog({ rewards, onClose, onClaimStart }: {
  onClaimStart?: () => void;
  rewards: ReturnType<typeof useStampRewards>;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const txt = usePageText('visit');
  const rewardName = (r: StampReward) => txt(r.slot === 'PROFILE' ? 'profile' : r.slot === 'POSTCARD' ? 'postcard' : 'cover');
  function renderRewardStatus(reward: StampReward, visitDays: number) {
    if (reward.state === 'LOCKED') return txt('left',{n:Math.max(0,reward.requiredDays-visitDays)});
    return txt(reward.state === 'AVAILABLE' ? 'available' : reward.equipped ? 'equipped' : 'owned');
  }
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
        <h2 id="stamp-reward-title">{received ? focused.code === 'smile_profile' ? txt('smile') :
          focused.slot === 'POSTCARD' ? txt('stored') : txt('setCover') : rewardName(focused)}</h2>
        <p>{received ? focused.code === 'smile_profile' ? txt('next') : txt('see')
          : `${txt('days',{n:focused.requiredDays})}　·　${renderRewardStatus(focused, progress?.visitDays ?? 0)}`}</p>
        {!received && focused.state === 'AVAILABLE' && <Action $primary disabled={writing} onClick={() => void claim(focused)}>
          {focused.slot === 'POSTCARD' ? txt('save') : focused.slot === 'PROFILE' ? txt('useProfile') : txt('useCover')}
        </Action>}
        {!received && focused.state === 'CLAIMED' && focused.slot !== 'POSTCARD' && <Action $primary disabled={writing}
          onClick={() => { if (focused.slot !== 'POSTCARD') void selectEquipment(focused.slot, focused); }}>
          {focused.equipped ? txt('reset') : txt('apply')}
        </Action>}
        {received ? <Action $primary onClick={dismiss}>{txt('returnBook')}</Action> : <Action onClick={() => setPreview(null)}>{txt('toGifts')}</Action>}
      </div> : <>
        <h2 id="stamp-reward-title">{unlocked ? txt('unlocked',{n:unlocked.requiredDays}) :
          progress && daysUntilNextReward(progress) === 1 ? txt('tomorrow') : txt('gifts')}</h2>
        {progress && <>
          <p>{txt('giftIntro')}</p>
          <Gifts>
            {progress.rewards.map(reward => (
              <Gift key={reward.code} $available={reward.state === 'AVAILABLE' || reward === progress.rewards[0]}>
                <RewardThumbnail code={reward.code} />
                <Action onClick={() => setPreview(reward.code)}>
                  <small>{txt('days',{n:reward.requiredDays})}　·　{renderRewardStatus(reward, progress.visitDays)}{reward.state === 'LOCKED' && ' · '+txt('preview')}</small>
                  <strong>{rewardName(reward)}　›</strong>
                </Action>
              </Gift>
            ))}
          </Gifts>
          {unlocked ? <>
            <Action $primary disabled={writing} onClick={() => unlocked.slot === 'PROFILE' ? void claim(unlocked) : setPreview(unlocked.code)}>
              {unlocked.slot === 'PROFILE' ? txt('useProfile') : txt('claim')}
            </Action>
            <Action onClick={dismiss}>{txt('later')}</Action>
          </> : <Action $primary onClick={dismiss}>{txt('returnBook')}</Action>}
        </>}
      </>}
      {loading && <p role="status">{txt('loading')}</p>}
      {error && (
        <>
          <p role="alert">{txt('failed')}</p>
          <Action type="button" onClick={() => void rewards.refresh()}>{txt('retry')}</Action>
        </>
      )}
      {!progress && <Action type="button" onClick={dismiss}>{txt('close')}</Action>}
    </Dialog>
  );
}
