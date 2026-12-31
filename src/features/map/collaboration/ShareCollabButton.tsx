'use client';

import { useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import styled from '@emotion/styled';
import { HugeiconsIcon } from '@hugeicons/react';
import { UserAdd01Icon, CheckmarkCircle01Icon } from '@hugeicons/core-free-icons';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth';
import { useCollab } from './MapCollabProvider';
import { mapCollabApi } from './api';
import { meok, ringShadow } from '@/design-system/tokens';

const Btn = styled.button<{ $copied: boolean }>`
  display: flex; align-items: center; gap: 6px; padding: 8px 14px 8px 10px;
  border: none; border-radius: var(--radius-xl); cursor: pointer; font-size: 13px; font-weight: 500;
  letter-spacing: -0.01em; white-space: nowrap; pointer-events: auto;
  transition: background 0.15s ease, transform 0.15s ease; flex-shrink: 0;
  background: ${({ $copied }) => ($copied ? '#2a7a4b' : 'rgba(255,255,255,0.92)')};
  color: ${({ $copied }) => ($copied ? '#fff' : meok[900])};
  backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px);
  border: 1px solid ${({ $copied }) => ($copied ? 'transparent' : 'rgba(0,0,0,0.07)')};
  box-shadow: ${ringShadow.light.card};
  &:hover { transform: scale(1.03); } &:active { transform: scale(0.97); }
  [data-theme='dark'] & {
    background: ${({ $copied }) => ($copied ? '#2a7a4b' : 'rgba(20,24,32,0.92)')};
    color: ${({ $copied }) => ($copied ? '#fff' : '#f0f0f0')};
    border-color: ${({ $copied }) => ($copied ? 'transparent' : 'rgba(255,255,255,0.12)')};
    box-shadow: ${ringShadow.dark.card};
  }
  @media (max-width: 1023px) { padding: 8px 10px; gap: 0; }
`;

const BtnLabel = styled.span`@media (max-width: 1023px) { display: none; }`;

export function ShareCollabButton() {
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const ctx = useCollab(); // null이면 아직 방 미참여
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);

  if (!isLoggedIn) return null;

  async function handleShare() {
    if (loading) return;
    setLoading(true);
    try {
      let shareUrl: string;
      let revokeInfo: { roomId: string; inviteId: string } | null = null;

      if (ctx) {
        const res = await ctx.createInvite();
        shareUrl = res.shareUrl;
        if (res.inviteId) revokeInfo = { roomId: ctx.roomId, inviteId: res.inviteId };
      } else {
        const res = await mapCollabApi.createRoom();
        shareUrl = res.invite.shareUrl;
        const inviteId = res.invite.inviteId ?? res.invite.id;
        if (inviteId) revokeInfo = { roomId: res.room.id, inviteId };
        const copiedLink = await navigator.clipboard?.writeText(shareUrl).then(() => true, () => false);
        if (window.confirm((copiedLink ? '초대 링크를 복사했어요.' : '지도를 만들었지만 링크를 복사하지 못했어요.') +
          '\n실시간 공유 지도로 바로 이동할까요?')) {
          router.replace('/map?room=' + encodeURIComponent(res.room.id));
        }
        if (!copiedLink) return;
      }

      if (ctx) await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success('친구 초대 링크가 복사됐어요!', {
        description: '친구가 이 링크로 들어오면 같은 지도를 함께 볼 수 있어요.',
        ...(revokeInfo && {
          action: {
            label: '초대 취소',
            onClick: () => {
              mapCollabApi.deleteInvite(revokeInfo!.roomId, revokeInfo!.inviteId)
                .then(() => toast.info('초대 링크를 무효화했어요.'))
                .catch(() => toast.error('초대 취소에 실패했어요.'));
            },
          },
        }),
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error('링크 생성에 실패했어요. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Btn
      type="button"
      onClick={handleShare}
      $copied={copied}
      disabled={loading}
      aria-label="친구와 지도 공유하기"
    >
      <HugeiconsIcon
        icon={copied ? CheckmarkCircle01Icon : UserAdd01Icon}
        size={16}
        strokeWidth={2}
      />
      <BtnLabel>{copied ? '링크 복사됨' : '친구 초대'}</BtnLabel>
    </Btn>
  );
}
