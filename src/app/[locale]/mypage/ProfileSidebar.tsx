import { VisitSummary } from './VisitSummary';
import { StampPreview } from './StampPreview';
import { useState } from 'react';
import { useIsAppleDevice } from '@/shared/hooks/useIsAppleDevice';
import { HugeiconsIcon } from '@hugeicons/react';
import { PenLineIcon } from '@hugeicons/core-free-icons';
import { OniAvatar } from '@/features/profile/OniAvatar';
import { PushSettings } from '@/features/push/PushSettings';
import { ThemeModeSwitch } from '@/design-system/components';
import type { OnmaruTheme } from '@/design-system/tokens';
import { SidebarWrapper, SurfaceCard, ProfileCardInner, AvatarRing, StatGrid, StatItem, StatValue, StatLabel } from './MyPage.styles';
import type { ProfileEditor } from './useProfileEditor';
import { ProfileForm, type ProfileAssets } from './ProfileForm';

// Keep these choices while the session temporarily displays the loading skeleton.
export function useProfileSidebar() {
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const isApple = useIsAppleDevice();
  const [oniVideoError, setOniVideoError] = useState(false);
  return {
    companion: { isApple, oniVideoError, setOniVideoError },
    deletion: { confirmingDelete, setConfirmingDelete },
  };
}

interface SidebarProps {
  theme: OnmaruTheme;
  user: { id: string; displayName: string; characterId?: string; backgroundId?: string };
  editor: ProfileEditor;
  assets: ProfileAssets;
  counts: { explorations: number; bookmarks: number | null; sounds: number | null };
  logout: () => void;
  deleteAccount: () => void;
  sidebar: ReturnType<typeof useProfileSidebar>;
}

export function ProfileSidebar({
  theme, user, editor, assets, counts, logout, deleteAccount, sidebar,
}: SidebarProps) {
  const c = theme.colors;
  const { PROFILE_CHARACTER_NAMES } = assets;
  return (
    <SidebarWrapper>
      {/* 프로필 보기 모드 */}
      {!editor.editingProfile && (
        <SurfaceCard $bg={c.bg.surface} $borderColor="rgba(255, 255, 255, 0.08)">
          <ProfileCardInner>
            <AvatarRing $borderColor={c.action.primary}>
              <OniAvatar characterId={user.characterId} backgroundId={user.backgroundId} size={76} />
            </AvatarRing>

            <div style={{ marginTop: '12px', fontSize: '12px', fontWeight: 700, color: c.action.primary }}>
              {PROFILE_CHARACTER_NAMES[user.characterId as keyof typeof PROFILE_CHARACTER_NAMES] ?? '온이'}
            </div>

            <div style={{ marginTop: '4px', fontSize: '24px', fontWeight: 800, color: c.text.primary, letterSpacing: '-0.025em' }}>
              {user.displayName || '길손'}님
            </div>

            <div style={{ display: 'flex', gap: '8px', marginTop: '16px', width: '100%' }}>
              <button
                type="button"
                onClick={editor.startEditing}
                style={{
                  flex: 1,
                  height: '44px',
                  borderRadius: '12px',
                  border: '1px solid #8882',
                  backgroundColor: c.bg.card,
                  color: c.text.primary,
                  fontSize: '13px',
                  fontWeight: 700,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  transition: 'background-color 0.15s ease',
                }}
              >
                <HugeiconsIcon icon={PenLineIcon} size={14} />
                프로필 변경
              </button>

              <button
                type="button"
                onClick={logout}
                style={{
                  height: '44px',
                  padding: '0 16px',
                  borderRadius: '12px',
                  border: '1px solid #8882',
                  backgroundColor: c.bg.card,
                  color: c.text.muted,
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  transition: 'color 0.15s ease',
                }}
              >
                로그아웃
              </button>
            </div>

            <StatGrid $bg={c.bg.card}>
              <StatItem>
                <StatValue $color={c.text.primary}>{counts.explorations}</StatValue>
                <StatLabel $color={c.text.muted}>저장 여정</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue $color={c.text.primary}>{counts.bookmarks ?? <span aria-label="개수 확인 중">—</span>}</StatValue>
                <StatLabel $color={c.text.muted}>북마크</StatLabel>
              </StatItem>
              <StatItem>
                <StatValue $color={c.text.primary}>{counts.sounds ?? <span aria-label="개수 확인 중">—</span>}</StatValue>
                <StatLabel $color={c.text.muted}>담은 소리</StatLabel>
              </StatItem>
            </StatGrid>

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: "100%", flexWrap: "wrap", gap: 6, whiteSpace: "nowrap", marginTop: "16px", paddingTop: '16px', borderTop: '1px solid rgba(128,128,128,0.1)' }}>
              <span style={{ fontSize: '13px', fontWeight: 600, color: c.text.secondary }}>테마</span>
              <ThemeModeSwitch />
            </div>
            <PushSettings />
          </ProfileCardInner>
        </SurfaceCard>
      )}
      {editor.editingProfile && (
        <ProfileForm theme={theme} user={user} editor={editor} assets={assets} />
      )}
      <VisitSummary accountId={user.id} />
      <StampPreview key={user.id} />
      <div className="profile-companion"><Companion theme={theme} {...sidebar.companion} /></div>
      <DeleteAccount theme={theme} deleteAccount={deleteAccount} {...sidebar.deletion} />
    </SidebarWrapper>
  );
}

function Companion({
  theme, isApple, oniVideoError, setOniVideoError,
}: { theme: OnmaruTheme } & SidebarProps['sidebar']['companion']) {
  const c = theme.colors;
  return (
    <SurfaceCard $bg={c.bg.surface} $borderColor="rgba(255, 255, 255, 0.08)">
      <div style={{ padding: '10px', display: 'flex', alignItems: 'center' }}>
        <div style={{ width: '92px', height: '92px', flexShrink: 0, filter: 'drop-shadow(0 10px 20px rgba(0, 0, 0, 0.15))' }}>
          {isApple || oniVideoError ? (
            <img src="/images/character/Oni_hi.png" alt="온이" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
          ) : (
            <video
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              onError={() => setOniVideoError(true)}
              onCanPlay={(e) => {
                e.currentTarget.muted = true;
                e.currentTarget.play().catch(() => {});
              }}
              style={{ width: '100%', height: '100%', objectFit: 'contain', background: 'transparent' }}
            >
              <source src="/videos/Oni_hi.webm" type="video/webm" onError={() => setOniVideoError(true)} />
            </video>
          )}
        </div>
        <div style={{color:c.text.secondary,fontSize:13,lineHeight:1.65,wordBreak:'keep-all'}}>
          <strong style={{color:c.text.primary}}>길잡이 온이</strong>
          <p style={{margin:'3px 0'}}>다음에 걷고 싶은 골목을 함께 찾아봐요.</p>
        </div>
      </div>
    </SurfaceCard>
  );
}

function DeleteAccount({
  theme, deleteAccount, confirmingDelete, setConfirmingDelete,
}: Pick<SidebarProps, 'theme' | 'deleteAccount'> & SidebarProps['sidebar']['deletion']) {
  const c = theme.colors;
  return (
    <div style={{ textAlign: 'center', paddingTop: '8px' }}>
      {confirmingDelete ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', padding: '16px', borderRadius: '16px', backgroundColor: `${c.error.primary}10`, border: `1px solid ${c.error.primary}30` }}>
          <p style={{ margin: 0, fontSize: '12.5px', color: c.error.primary, lineHeight: 1.5 }}>
            탈퇴를 신청하면 모든 기기에서 로그아웃되고 계정 삭제 절차가 시작됩니다. 계속할까요?
          </p>
          <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              style={{ height: '32px', padding: '0 14px', borderRadius: '8px', border: 'none', backgroundColor: c.bg.card, color: c.text.secondary, fontSize: '12px', fontWeight: 600, cursor: 'pointer' }}
            >
              취소
            </button>
            <button
              type="button"
              onClick={() => void deleteAccount()}
              style={{ height: '32px', padding: '0 14px', borderRadius: '8px', border: 'none', backgroundColor: c.error.primary, color: c.text.inverse, fontSize: '12px', fontWeight: 700, cursor: 'pointer' }}
            >
              탈퇴확인
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setConfirmingDelete(true)}
          style={{ border: 'none', background: 'transparent', color: c.text.muted, fontSize: '12px', textDecoration: 'underline', cursor: 'pointer' }}
        >
          회원 탈퇴
        </button>
      )}
    </div>
  );
}
