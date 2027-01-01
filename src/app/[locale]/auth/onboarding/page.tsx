'use client';

import React, { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useRouter } from '@/i18n/navigation';
import styled from '@emotion/styled';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth';
import { useOnmaruTheme } from '@/design-system/ThemeProvider';
import type { OnmaruTheme } from '@/design-system/tokens';
import { OniAvatar } from '@/features/profile/OniAvatar';
import {
  CHARACTER_IDS,
  BACKGROUND_IDS,
  PROFILE_BACKGROUNDS,
  PROFILE_CHARACTER_NAMES,
  type CharacterId,
  type BackgroundId,
} from '@/features/profile';
import { defaultMemberRepository } from '@/features/auth/public/member';
import {
  useAuthSessionStore,
  isOnboardingComplete,
  isValidOnboardingNickname,
  rememberLegacyOnboarding,
  sanitizeInternalNextPath,
} from '@/features/auth/public/session';
import { OniWelcomeStep } from './OniWelcomeStep';

const PageWrapper = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: calc(100vh - 120px);
  padding: 40px 20px 60px;
`;

const Card = styled.div`
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 32px;
`;

const Heading = styled.h1`
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: inherit;
  margin: 0;
  text-align: center;
`;

const Sub = styled.p`
  font-size: 14px;
  line-height: 1.5;
  color: var(--color-text-secondary, #888);
  text-align: center;
  margin: 0;
`;

const Section = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const Label = styled.span`
  font-size: 13px;
  font-weight: 600;
  color: var(--color-text-secondary, #888);
  letter-spacing: 0.04em;
`;

const PreviewWrap = styled.div`
  display: flex;
  justify-content: center;
  margin-bottom: 4px;
`;

const CharGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(max(66px, 18%), 1fr));
  gap: 8px;
`;

const CharCell = styled.button<{ selected: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
  padding: 8px 4px;
  border-radius: 12px;
  border: 2px solid ${({ selected, theme }) => (selected ? ((theme as OnmaruTheme).colors?.action?.primary ?? '#FF5500') : 'transparent')};
  background: ${({ selected, theme }) => (selected ? ((theme as OnmaruTheme).colors?.action?.primaryBg ?? '#FFF1E8') : 'transparent')};
  cursor: pointer;
  transition: border-color 0.15s, background 0.15s;
  &:hover {
    background: rgba(0, 0, 0, 0.04);
  }
`;

const CharName = styled.span`
  font-size: 10px;
  color: var(--color-text-secondary, #888);
  text-align: center;
  line-height: 1.3;
  word-break: keep-all;
`;

const BgGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 8px;
`;

const BgCell = styled.button<{ color: string; selected: boolean }>`
  height: 36px;
  border-radius: 8px;
  background: ${({ color }) => color};
  border: 2px solid ${({ selected, theme }) => (selected ? ((theme as OnmaruTheme).colors?.action?.primary ?? '#FF5500') : 'transparent')};
  cursor: pointer;
  transition: border-color 0.15s;
  &:hover {
    opacity: 0.85;
  }
`;

const NicknameInput = styled.input`
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border-radius: 10px;
  border: 1.5px solid var(--color-border, #e0e0e0);
  font-size: 15px;
  font-weight: 500;
  background: var(--color-surface, #fff);
  color: inherit;
  outline: none;
  box-sizing: border-box;
  transition: border-color 0.15s;
  &:focus {
    border-color: ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primary ?? '#FF5500'};
  }
  &:focus-visible {
    outline: 2px solid ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primary ?? '#FF5500'};
    outline-offset: 2px;
  }
`;

const NicknameHint = styled.p`
  font-size: 12px;
  color: var(--color-text-secondary, #888);
  margin: -6px 0 0;
`;

const StartButton = styled.button<{ disabled: boolean }>`
  width: 100%;
  height: 52px;
  border-radius: 12px;
  border: none;
  background: ${({ disabled, theme }) => (disabled ? '#ccc' : ((theme as OnmaruTheme).colors?.action?.primaryFill ?? '#CC4300'))};
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  cursor: ${({ disabled }) => (disabled ? 'not-allowed' : 'pointer')};
  transition: background 0.18s, transform 0.12s;
  &:hover:not(:disabled) {
    background: ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primaryFillHover ?? '#A33600'};
    transform: translateY(-1px);
  }
  &:active:not(:disabled) {
    background: ${({ theme }) => (theme as OnmaruTheme).colors?.action?.primaryFillHover ?? '#A33600'};
    transform: scale(0.98);
  }
`;

function OnboardingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = sanitizeInternalNextPath(searchParams.get('next'), { stripLocale: true });
  const { user, isLoading, isLoggedIn } = useAuth();
  const { theme } = useOnmaruTheme();
  const applyProfile = useAuthSessionStore((s) => s.applyProfile);

  const [charId, setCharId] = useState<CharacterId>('CHARACTER_01');
  const [bgId, setBgId] = useState<BackgroundId>('BACKGROUND_01');
  const [nickname, setNickname] = useState('');
  const [saving, setSaving] = useState(false);
  const [step, setStep] = useState<'profile' | 'welcome'>('profile');
  const savingRef = useRef(false);
  const initialized = useRef(false);

  // 로그인 체크
  useEffect(() => {
    if (!isLoading && !isLoggedIn) {
      const loginPath = nextUrl !== '/' ? `/auth/login?next=${encodeURIComponent(nextUrl)}` : '/auth/login';
      router.replace(loginPath);
    }
  }, [isLoading, isLoggedIn, nextUrl, router]);

  // 기존 프로필 초기값 설정 (이미 온보딩 완료 시 마이페이지로)
  useEffect(() => {
    if (!user || initialized.current) return;
    initialized.current = true;
    const done = isOnboardingComplete(user, { getItem: (key) => localStorage.getItem(key) });
    if (done) {
      router.replace(nextUrl);
      return;
    }
    setNickname(user.displayName || '');
    if (user.characterId) setCharId(user.characterId as CharacterId);
    if (user.backgroundId) setBgId(user.backgroundId as BackgroundId);
  }, [user, nextUrl, router]);

  const nicknameValid = isValidOnboardingNickname(nickname);

  const handleSave = async () => {
    if (!user || !nicknameValid || saving || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    try {
      const updated = await defaultMemberRepository.updateMyProfile({
        displayName: nickname.trim(),
        characterId: charId,
        backgroundId: bgId,
      });
      applyProfile(updated);
      if (updated.onboardingCompleted === false) {
        toast.error('프로필 완료 상태를 확인하지 못했어요. 다시 시도해주세요.');
        return;
      }
      rememberLegacyOnboarding(updated, { setItem: (key, value) => localStorage.setItem(key, value) });
      toast.success('프로필이 설정됐어요!');
      setStep('welcome');
    } catch {
      toast.error('저장에 실패했어요. 다시 시도해주세요.');
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  if (isLoading || !user) return null;

  const c = theme.colors;

  if (step === 'welcome') {
    return (
      <PageWrapper>
        <OniWelcomeStep
          nickname={nickname.trim()}
          characterId={charId}
          backgroundId={bgId}
          onFinish={() => router.replace(nextUrl)}
        />
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <Card>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8, textAlign: 'center' }}>
          <Heading style={{ color: c.text.primary }}>온마루에 오신 걸 환영해요!</Heading>
          <Sub>프로필을 설정하고 한옥 여정을 시작해보세요</Sub>
        </div>

        {/* 미리보기 */}
        <PreviewWrap>
          <OniAvatar characterId={charId} backgroundId={bgId} size={100} />
        </PreviewWrap>

        {/* 캐릭터 선택 */}
        <Section>
          <Label>온이 캐릭터 선택</Label>
          <CharGrid>
            {CHARACTER_IDS.map((id) => (
              <CharCell
                key={id}
                type="button"
                selected={charId === id}
                aria-pressed={charId === id}
                onClick={() => setCharId(id)}
              >
                <OniAvatar characterId={id} backgroundId={bgId} size={48} />
                <CharName>{PROFILE_CHARACTER_NAMES[id]}</CharName>
              </CharCell>
            ))}
          </CharGrid>
        </Section>

        {/* 배경색 선택 */}
        <Section>
          <Label>배경 색상 선택</Label>
          <BgGrid>
            {BACKGROUND_IDS.map((id, idx) => (
              <BgCell
                key={id}
                type="button"
                color={PROFILE_BACKGROUNDS[id]}
                selected={bgId === id}
                aria-label={`배경 색상 ${idx + 1}`}
                aria-pressed={bgId === id}
                onClick={() => setBgId(id)}
              />
            ))}
          </BgGrid>
        </Section>

        {/* 닉네임 설정 */}
        <Section>
          <Label>닉네임</Label>
          <NicknameInput
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="닉네임을 입력해주세요"
            maxLength={20}
          />
          <NicknameHint>2~20자로 입력해주세요</NicknameHint>
        </Section>

        <StartButton disabled={!nicknameValid || saving} onClick={handleSave}>
          {saving ? '저장 중…' : '온마루 시작하기'}
        </StartButton>
      </Card>
    </PageWrapper>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={null}>
      <OnboardingPageContent />
    </Suspense>
  );
}
