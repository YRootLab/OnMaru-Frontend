'use client';

import { useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { USE_MOCK, isOnmaruApiError } from '@/shared/api';
import { buildLoginUrl, providerUrl, type LoginProvider } from '../api/kakaoAuth';
import { clearPrivateClientState, markSessionHint } from '../privateState';
import { defaultMemberRepository } from '../api/memberApi';
import { resetConversationCache } from '@/features/journey-curator/public/history';
import { useAuthSessionStore } from '../store/useAuthSessionStore';
import { resolveKakaoLoginReturnTo, sanitizeInternalNextPath } from '../services/authReturn';

// 여정 저장 중 로그인으로 빠졌을 때 돌아올 곳. pendingSaveBridge(journey-curator)의
// sessionStorage 키와 같은 값이다 — feature 간 직접 import 금지 규칙 때문에 문자열로만 맞춘다.
const PENDING_SAVE_KEY = 'onmaru_pending_save_v1';
// 목 모드용 흉내 세션 플래그(가이드 §3의 "Auth 키만 유지"를 sessionStorage로 흉내낸 것).
const MOCK_SESSION_KEY = 'onmaru.mock_session';
const MOCK_USER_ID = 'mock_guest';
const MOCK_USER_NAME = '도담';

const SESSION_END_KEY = 'onmaru.sessionEnded';

export function useSessionEndSync() {
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== SESSION_END_KEY || !event.newValue) return;
      useAuthSessionStore.getState().clear();
      resetConversationCache();
      clearPrivateClientState();
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);
}

export function useAuth() {
  const router = useRouter();
  const user = useAuthSessionStore((s) => s.user);
  const ensureSessionLoaded = useAuthSessionStore((s) => s.ensureSessionLoaded);
  const applyProfile = useAuthSessionStore((s) => s.applyProfile);
  const clearSession = useAuthSessionStore((s) => s.clear);
  const resetSession = useAuthSessionStore((s) => s.reset);

  // 세션 쿠키(HttpOnly)로만 로그인 여부를 알 수 있으니 마운트 시 서버에 물어본다.
  // 실서버: GET /members/me (200 = 로그인, 401 = 비로그인, 자동 재시도 없음 — 가이드 §1-5).
  // 목 모드: 백엔드가 없으니 비로그인으로 시작하고, ?auth=success 복귀 시 흉내로 세션 생성.
  useEffect(() => {
    try {
      if (process.env.NODE_ENV === 'development' && USE_MOCK && typeof window !== 'undefined' && window.sessionStorage.getItem(MOCK_SESSION_KEY)) {
        if (!useAuthSessionStore.getState().user) {
          applyProfile({
            id: MOCK_USER_ID,
            displayName: MOCK_USER_NAME,
            characterId: 'CHARACTER_01',
            backgroundId: 'BACKGROUND_01',
          });
        }
        return;
      }
    } catch {
      // Storage read failed; treat as no mock session.
    }

    if (!USE_MOCK) {
      // 세션 로드 성공 시 hint 설정 — hasAuthenticatedUser()가 북마크 등에서 체크하기 때문.
      ensureSessionLoaded().then(() => {
        if (useAuthSessionStore.getState().user) markSessionHint();
      });
      return;
    }
    clearSession();
  }, [USE_MOCK, applyProfile, clearSession, ensureSessionLoaded]);

  // 일반 진입점은 제공자 선택 화면을 거친다.
  // 선택한 제공자의 백엔드 로그인 경로로
  // 브라우저를 통째로 보내면 code 교환·세션 발급이 백엔드에서 끝나고
  // `{returnTo}?auth=success|failed`로 돌아온다(useAuthReturn에서 파싱).
  const beginLogin = useCallback((provider?: LoginProvider) => {
    let returnTo = '/';
    if (typeof window !== 'undefined') {
      returnTo = resolveKakaoLoginReturnTo({
        pathname: window.location.pathname,
        search: window.location.search,
        // 저장 intent가 대기 중이면 홈으로 돌아와 마저 저장한다.
        hasPendingSave: Boolean(window.sessionStorage.getItem(PENDING_SAVE_KEY)),
      });
    }

    const params = new URLSearchParams(window.location.search);
    const target = provider && params.get('returnTo');
    if (target) returnTo = sanitizeInternalNextPath(target, { fallback: returnTo }).split('#')[0];
    if (process.env.NODE_ENV === 'development' && USE_MOCK) {
      // 목 모드: 백엔드가 없으니 백엔드 왕복을 흉내낸다 — returnTo로 이동해
      // useAuthReturn이 ?auth=success를 파싱해 세션을 만들게 한다.
      const sep = returnTo.includes('?') ? '&' : '?';
      window.location.href = `${returnTo}${sep}auth=success`;
      return;
    }
    window.location.href = provider
      ? providerUrl(provider, returnTo, params.get('explorationId') || undefined)
      : buildLoginUrl(returnTo);
  }, []);
  const loginWithKakao = useCallback(() => beginLogin(), [beginLogin]);

  // 목 모드 전용: 백엔드 왕복 없이 세션을 흉내낸다(?auth=success 복귀 시 호출).
  const completeMockKakaoLogin = useCallback((): boolean => {
    if (process.env.NODE_ENV === 'development') {
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(MOCK_SESSION_KEY, '1');
      }
      markSessionHint();
      const nextUser = applyProfile({
        id: MOCK_USER_ID,
        displayName: MOCK_USER_NAME,
        characterId: 'CHARACTER_01',
        backgroundId: 'BACKGROUND_01',
      });
      toast.success(`${nextUser.displayName}님, 환영해요!`);
      return true;
    }
    return false;
  }, [applyProfile]);

  // ?auth=success 복귀 후 호출 — 백엔드가 이미 세션 쿠키를 심었으니 /members/me로 확정한다.
  const refreshSessionAfterKakaoLogin = useCallback(async (): Promise<boolean> => {
    try {
      const profile = await defaultMemberRepository.getMyProfile();
      markSessionHint();
      const nextUser = applyProfile(profile);
      toast.success(`${nextUser.displayName}님, 환영해요!`);
      return true;
    } catch {
      // 401 AUTH_REQUIRED 등 — undefined 상태로 남지 않도록 게스트 상태를 확정한다.
      clearSession();
      toast.error('로그인에 실패했어요. 다시 시도해 주세요.');
      return false;
    }
  }, [applyProfile, clearSession]);

  const endSession = useCallback(async (deleting: boolean) => {
    let expired = false;
    try {
      if (!USE_MOCK) {
        if (deleting) {
          const receipt = await defaultMemberRepository.deleteMyAccount();
          if (receipt?.status !== 'DELETING') throw new Error('Missing deletion receipt');
        } else {
          await defaultMemberRepository.logout();
        }
      }
    } catch (error) {
      // 401이면 서버 세션은 이미 끝났다. 이 브라우저에 남은 정보만 지운다.
      expired = isOnmaruApiError(error) && error.status === 401;
      if (!expired) {
        toast.error(deleting ? '탈퇴 접수를 확인하지 못했어요. 다시 시도해 주세요.' : '로그아웃을 확인하지 못했어요. 다시 시도해 주세요.');
        return;
      }
    }
    try {
      clearPrivateClientState();
      window.localStorage.setItem(SESSION_END_KEY, String(Date.now()));
    } catch {
      toast.error('브라우저의 저장 데이터를 모두 지우지 못했어요.');
    }
    resetConversationCache();
    if (deleting && !expired) resetSession();
    else clearSession();
    if (deleting && expired) toast.error('로그인이 만료되어 탈퇴를 접수하지 못했어요. 다시 로그인한 뒤 시도해 주세요.');
    else toast.success(deleting ? '탈퇴가 접수되어 모든 기기에서 로그아웃됐어요.' : '로그아웃했어요.');
    router.replace('/');
  }, [router, clearSession, resetSession]);

  const logout = useCallback(() => endSession(false), [endSession]);
  const deleteAccount = useCallback(() => endSession(true), [endSession]);

  return {
    user: user ?? null,
    // 세션이 확정되기 전(서버 확인 중)엔 로딩으로 취급해 비로그인 판정 선회를 막는다.
    isLoading: user === undefined,
    isLoggedIn: !!user,
    loginWithKakao,
    beginLogin,
    completeMockKakaoLogin,
    refreshSessionAfterKakaoLogin,
    logout,
    deleteAccount,
  };
}
