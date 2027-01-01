import { OniAvatar } from '@/features/profile/OniAvatar';
import type { OnmaruTheme } from '@/design-system/tokens';
import { SurfaceCard } from './MyPage.styles';
import type { ProfileEditor } from './useProfileEditor';

export interface ProfileAssets {
  CHARACTER_IDS: readonly string[];
  BACKGROUND_IDS: readonly string[];
  PROFILE_CHARACTER_NAMES: Record<string, string>;
  PROFILE_BACKGROUNDS: Record<string, string>;
}

export function ProfileForm({
  user, editor, assets, theme,
}: {
  user: { displayName: string };
  editor: ProfileEditor;
  assets: ProfileAssets;
  theme: OnmaruTheme;
}) {
  const c = theme.colors;
  const { CHARACTER_IDS, BACKGROUND_IDS, PROFILE_CHARACTER_NAMES, PROFILE_BACKGROUNDS } = assets;
  const {
    draftName, setDraftName, draftCharacter, setDraftCharacter, draftBackground, setDraftBackground,
    nicknameAvailable, isCheckingNickname, nicknameFeedback, profileSaving, saveProfile, cancelEditing,
  } = editor;
  return (
    <SurfaceCard $bg={c.bg.surface} $borderColor={c.action.primary}>
      <div style={{ padding: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '18px' }}>
          <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 800, color: c.text.primary }}>프로필 수정</h3>
        </div>

        {/* 실시간 아바타 미리보기 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '20px', padding: '16px', backgroundColor: c.bg.card, borderRadius: '16px' }}>
          <OniAvatar characterId={draftCharacter} backgroundId={draftBackground} size={64} />
          <div>
            <div style={{ fontSize: '11px', fontWeight: 700, color: c.action.primary, marginBottom: '2px' }}>
              {PROFILE_CHARACTER_NAMES[draftCharacter as keyof typeof PROFILE_CHARACTER_NAMES] ?? '온이'}
            </div>
            <div style={{ fontSize: '17px', fontWeight: 800, color: c.text.primary, letterSpacing: '-0.02em' }}>
              {draftName || '닉네임 입력'}
            </div>
          </div>
        </div>

        {/* 닉네임 입력 */}
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '12px', fontWeight: 700, color: c.text.secondary, marginBottom: '8px' }}>닉네임</label>
          <input
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            maxLength={20}
            placeholder="2~20자 닉네임"
            style={{
              width: '100%',
              padding: '11px 14px',
              borderRadius: '12px',
              border: `1.5px solid ${
                nicknameAvailable === false
                  ? '#ef4444'
                  : nicknameAvailable === true && draftName.trim() !== (user.displayName || '')
                  ? '#10b981'
                  : c.bg.card
              }`,
              backgroundColor: c.bg.app,
              color: c.text.primary,
              fontSize: '14px',
              outline: 'none',
            }}
            onFocus={(e) => {
              if (nicknameAvailable !== false) {
                e.currentTarget.style.borderColor = c.action.primary;
              }
            }}
            onBlur={(e) => {
              if (nicknameAvailable === false) {
                e.currentTarget.style.borderColor = '#ef4444';
              } else if (nicknameAvailable === true && draftName.trim() !== (user.displayName || '')) {
                e.currentTarget.style.borderColor = '#10b981';
              } else {
                e.currentTarget.style.borderColor = c.bg.card;
              }
            }}
          />
          {isCheckingNickname && (
            <div style={{ fontSize: '11.5px', color: c.text.muted, marginTop: '6px', marginLeft: '4px' }}>
              닉네임 중복 확인 중…
            </div>
          )}
          {!isCheckingNickname && nicknameFeedback && (
            <div
              style={{
                fontSize: '11.5px',
                color: nicknameFeedback.isError ? '#ef4444' : '#10b981',
                marginTop: '6px',
                marginLeft: '4px',
                fontWeight: 600,
              }}
            >
              {nicknameFeedback.text}
            </div>
          )}
        </div>

        {/* 캐릭터 선택 (5종) */}
        <div style={{ marginBottom: '20px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: c.text.secondary, marginBottom: '10px' }}>캐릭터 선택</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(max(56px, 18%), 1fr))', gap: '6px' }}>
            {CHARACTER_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-label={PROFILE_CHARACTER_NAMES[id]}
                aria-pressed={draftCharacter === id}
                onClick={() => setDraftCharacter(id)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: '4px',
                  padding: '6px 2px',
                  border: `2px solid ${draftCharacter === id ? c.action.primary : 'transparent'}`,
                  borderRadius: '14px',
                  cursor: 'pointer',
                  background: draftCharacter === id ? `${c.action.primary}15` : 'transparent',
                  outline: 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <OniAvatar characterId={id} backgroundId={draftBackground} size={44} />
                <span style={{ fontSize: '9px', fontWeight: 700, color: draftCharacter === id ? c.action.primary : c.text.muted, textAlign: 'center', lineHeight: 1.1, wordBreak: 'keep-all' }}>
                  {PROFILE_CHARACTER_NAMES[id].replace('온이', '')}온이
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* 배경색 선택 */}
        <div style={{ marginBottom: '24px' }}>
          <div style={{ fontSize: '12px', fontWeight: 700, color: c.text.secondary, marginBottom: '10px' }}>배경색 선택</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {BACKGROUND_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-label={`배경 ${id}`}
                aria-pressed={draftBackground === id}
                onClick={() => setDraftBackground(id)}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: '50%',
                  backgroundColor: PROFILE_BACKGROUNDS[id],
                  border: `3px solid ${draftBackground === id ? c.action.primary : 'transparent'}`,
                  cursor: 'pointer',
                  outline: 'none',
                  boxShadow: draftBackground === id ? `0 0 0 2px ${c.action.primary}` : 'none',
                  transition: 'transform 0.15s ease',
                }}
              />
            ))}
          </div>
        </div>

        {/* 저장 / 취소 버튼 */}
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            disabled={
              profileSaving ||
              isCheckingNickname ||
              nicknameAvailable === false ||
              !(draftName.trim().length >= 2 && draftName.trim().length <= 20)
            }
            onClick={saveProfile}
            style={{
              flex: 1,
              height: '42px',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: c.action.primaryFill,
              color: '#ffffff',
              fontSize: '14px',
              fontWeight: 700,
              cursor:
                profileSaving ||
                isCheckingNickname ||
                nicknameAvailable === false ||
                !(draftName.trim().length >= 2 && draftName.trim().length <= 20)
                  ? 'not-allowed'
                  : 'pointer',
              opacity:
                profileSaving ||
                isCheckingNickname ||
                nicknameAvailable === false ||
                !(draftName.trim().length >= 2 && draftName.trim().length <= 20)
                  ? 0.6
                  : 1,
            }}
          >
            {profileSaving ? '저장 중…' : '저장'}
          </button>
          <button
            type="button"
            onClick={cancelEditing}
            style={{
              height: '42px',
              padding: '0 18px',
              borderRadius: '12px',
              border: 'none',
              backgroundColor: c.bg.card,
              color: c.text.secondary,
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            취소
          </button>
        </div>
      </div>
    </SurfaceCard>
  );
}
