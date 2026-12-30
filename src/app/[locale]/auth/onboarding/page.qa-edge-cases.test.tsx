// @vitest-environment jsdom
import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import OnboardingPage from './page';
import { useAuthSessionStore } from '@/features/auth/public/session';
import { defaultMemberRepository } from '@/features/auth/public/member';

const { replace, toastError, toastSuccess } = vi.hoisted(() => ({
  replace: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
}));

vi.mock('next/navigation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('next/navigation')>();
  return {
    ...actual,
    useRouter: () => ({ replace }),
    useSearchParams: () => new URLSearchParams('next=/mypage'),
  };
});
vi.mock('@/i18n/navigation', () => ({ useRouter: () => ({ replace }) }));
vi.mock('sonner', () => ({ toast: { success: toastSuccess, error: toastError } }));
vi.mock('@/features/auth', () => ({
  useAuth: () => ({
    user: useAuthSessionStore((s) => s.user),
    isLoading: false,
    isLoggedIn: true,
  }),
}));
vi.mock('@/features/profile/OniAvatar', () => ({ OniAvatar: () => <span /> }));
vi.mock('@/design-system/ThemeProvider', () => ({
  useOnmaruTheme: () => ({ theme: { colors: { text: { primary: '#111' } } } }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  useAuthSessionStore.getState().applyProfile({
    id: 'm-qa',
    displayName: '',
    onboardingCompleted: false,
  });
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('QA Edge Cases: OnboardingPage input, duplicate submit, and network errors', () => {
  it('disables submit for empty, whitespace-only, and 1-char nicknames', () => {
    render(<OnboardingPage />);
    const input = screen.getByPlaceholderText('닉네임을 입력해주세요');
    const button = screen.getByRole('button', { name: '온마루 시작하기' });

    expect(button.hasAttribute('disabled')).toBe(true);

    fireEvent.change(input, { target: { value: '     ' } });
    expect(button.hasAttribute('disabled')).toBe(true);

    fireEvent.change(input, { target: { value: '가' } });
    expect(button.hasAttribute('disabled')).toBe(true);

    fireEvent.change(input, { target: { value: '가나' } });
    expect(button.hasAttribute('disabled')).toBe(false);
  });

  it('enforces maxLength=20 and accepts emoji/non-ASCII nicknames with trimming', async () => {
    const updateSpy = vi
      .spyOn(defaultMemberRepository, 'updateMyProfile')
      .mockResolvedValue({ id: 'm-qa', displayName: '한옥여행🇰🇷✨', onboardingCompleted: true });

    render(<OnboardingPage />);
    const input = screen.getByPlaceholderText('닉네임을 입력해주세요') as HTMLInputElement;
    expect(input.maxLength).toBe(20);

    fireEvent.change(input, { target: { value: '  한옥여행🇰🇷✨  ' } });
    const button = screen.getByRole('button', { name: '온마루 시작하기' });
    expect(button.hasAttribute('disabled')).toBe(false);

    fireEvent.click(button);
    await waitFor(() => expect(screen.getByRole('button', { name: '건너뛰기' })).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: '건너뛰기' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/mypage'));
    expect(updateSpy).toHaveBeenCalledWith(
      expect.objectContaining({ displayName: '한옥여행🇰🇷✨' }),
    );
    expect(toastSuccess).toHaveBeenCalledTimes(1);
  });

  it('blocks duplicate rapid clicks while save request is in flight', async () => {
    let resolveSave!: (value: {
      id: string;
      displayName: string;
      onboardingCompleted: boolean;
    }) => void;
    const updateSpy = vi.spyOn(defaultMemberRepository, 'updateMyProfile').mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveSave = resolve;
        }),
    );

    render(<OnboardingPage />);
    const input = screen.getByPlaceholderText('닉네임을 입력해주세요');
    fireEvent.change(input, { target: { value: '연타테스트' } });

    const button = screen.getByRole('button', { name: '온마루 시작하기' });
    fireEvent.click(button);
    fireEvent.click(button);
    fireEvent.click(button);

    expect(updateSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: '저장 중…' }).hasAttribute('disabled')).toBe(true);

    resolveSave({ id: 'm-qa', displayName: '연타테스트', onboardingCompleted: true });
    await waitFor(() => expect(screen.getByRole('button', { name: '건너뛰기' })).toBeTruthy());
    fireEvent.click(screen.getByRole('button', { name: '건너뛰기' }));
    await waitFor(() => expect(replace).toHaveBeenCalledWith('/mypage'));
  });

  it('recovers cleanly and notifies user on timeout / 5xx error', async () => {
    vi.spyOn(defaultMemberRepository, 'updateMyProfile').mockRejectedValue(
      new Error('Request timeout (504)'),
    );

    render(<OnboardingPage />);
    const input = screen.getByPlaceholderText('닉네임을 입력해주세요');
    fireEvent.change(input, { target: { value: '타임아웃유저' } });

    fireEvent.click(screen.getByRole('button', { name: '온마루 시작하기' }));

    await waitFor(() => expect(toastError).toHaveBeenCalledTimes(1));
    expect(screen.getByRole('button', { name: '온마루 시작하기' }).hasAttribute('disabled')).toBe(
      false,
    );
    expect(replace).not.toHaveBeenCalled();
  });
});
