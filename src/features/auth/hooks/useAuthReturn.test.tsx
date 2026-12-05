// @vitest-environment jsdom
import { cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuthReturn } from './useAuthReturn';
import { useAuthSessionStore } from '../store/useAuthSessionStore';
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/api/client')>(),
  USE_MOCK: false,
}));
const { replace, refresh, pending } = vi.hoisted(() => ({ replace: vi.fn(), refresh: vi.fn(), pending: vi.fn() }));
vi.mock('next/navigation', () => ({ useRouter: () => ({ replace }), usePathname: () => '/' }));
vi.mock('./useAuth', () => ({ useAuth: () => ({ refreshSessionAfterKakaoLogin: refresh, completeMockKakaoLogin: refresh }) }));
vi.mock('@/features/journey-curator/store/pendingSaveBridge', () => ({ hasPendingSave: pending }));
vi.mock('sonner', () => ({ toast: { error: vi.fn() } }));
beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
  window.history.replaceState({}, '', '/?auth=success');
  refresh.mockResolvedValue(true);
  pending.mockReturnValue(false);
});
afterEach(cleanup);

describe('login return onboarding navigation (#844)', () => {
  it.each([
    { flag: true, stored: false, expected: '/' },
    { flag: false, stored: true, expected: '/auth/onboarding?next=%2F' },
    { flag: undefined, stored: true, expected: '/' },
    { flag: undefined, stored: false, expected: '/auth/onboarding?next=%2F' },
  ])('server $flag / local $stored → $expected', async ({ flag, stored, expected }) => {
    if (stored) localStorage.setItem('onmaru_onboarding_v1_m-1', '1');
    useAuthSessionStore.getState().applyProfile({ id: 'm-1', displayName: '여행자', onboardingCompleted: flag });
    renderHook(useAuthReturn);
    await waitFor(() => expect(replace.mock.calls[0]?.[0]).toBe(expected));
  });
});

it('requires onboarding before resuming a pending save for an incomplete member', async () => {
  pending.mockReturnValue(true);
  useAuthSessionStore.getState().applyProfile({ id: 'm-1', displayName: '여행자', onboardingCompleted: false });
  renderHook(useAuthReturn);
  await waitFor(() => expect(replace.mock.calls[0]?.[0]).toBe('/auth/onboarding?next=%2F'));
});
