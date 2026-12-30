// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import OnboardingPage from './page';
import { useAuthSessionStore } from '@/features/auth/store/useAuthSessionStore';
import { defaultMemberRepository } from '@/features/auth/api/memberApi';
const { replace } = vi.hoisted(() => ({ replace: vi.fn() }));
vi.mock('next/navigation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/navigation')>();
  return {
    ...actual,
    useRouter: () => ({ replace }),
    useSearchParams: () => new URLSearchParams('next=/mypage'),
  };
});
vi.mock('@/i18n/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock('@/features/auth', () => ({ useAuth: () => ({ user: useAuthSessionStore((s) => s.user), isLoading: false, isLoggedIn: true }) }));
vi.mock('@/features/profile/OniAvatar', () => ({ OniAvatar: () => <span /> }));
vi.mock('@/design-system/ThemeProvider', () => ({ useOnmaruTheme: () => ({ theme: { colors: { text: { primary: '#111' } } } }) }));

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  useAuthSessionStore.getState().applyProfile({ id: 'm-1', displayName: '길손', onboardingCompleted: false });
});
afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('onboarding server authority (#844)', () => {
  it('skips a completed member in a browser with no local history', async () => {
    useAuthSessionStore.getState().applyProfile({ id: 'm-1', displayName: '길손', onboardingCompleted: true });
    render(<OnboardingPage />);
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/mypage'));
  });
  it('keeps an incomplete member on onboarding despite old local completion', () => {
    localStorage.setItem('onmaru_onboarding_v1_m-1', '1');
    render(<OnboardingPage />);
    expect(replace).not.toHaveBeenCalled();
  });
  it('applies only the successful PATCH response completion to the session', async () => {
    vi.spyOn(defaultMemberRepository, 'updateMyProfile').mockResolvedValue({ id: 'm-1', displayName: '길손', onboardingCompleted: true });
    render(<OnboardingPage />);
    fireEvent.click(screen.getByRole('button', { name: '온마루 시작하기' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/mypage'));
    expect(useAuthSessionStore.getState().user?.onboardingCompleted).toBe(true);
    expect(localStorage.getItem('onmaru_onboarding_v1_m-1')).toBeNull();
  });
  it('does not mark completion or navigate when PATCH fails', async () => {
    vi.spyOn(defaultMemberRepository, 'updateMyProfile').mockRejectedValue(new Error('failed'));
    render(<OnboardingPage />);
    fireEvent.click(screen.getByRole('button', { name: '온마루 시작하기' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '온마루 시작하기' }).hasAttribute('disabled')).toBe(false));
    expect(replace).not.toHaveBeenCalled();
    expect(useAuthSessionStore.getState().user?.onboardingCompleted).toBe(false);
    expect(localStorage.getItem('onmaru_onboarding_v1_m-1')).toBeNull();
  });
  it('does not fabricate completion when PATCH returns explicit false', async () => {
    vi.spyOn(defaultMemberRepository, 'updateMyProfile').mockResolvedValue({ id: 'm-1', displayName: '길손', onboardingCompleted: false });
    render(<OnboardingPage />);
    fireEvent.click(screen.getByRole('button', { name: '온마루 시작하기' }));
    await waitFor(() => expect(screen.getByRole('button', { name: '온마루 시작하기' }).hasAttribute('disabled')).toBe(false));
    expect(replace).not.toHaveBeenCalled();
    expect(useAuthSessionStore.getState().user?.onboardingCompleted).toBe(false);
    expect(localStorage.getItem('onmaru_onboarding_v1_m-1')).toBeNull();
  });
});
