// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useAuth, useSessionEndSync } from './useAuth';
import { useAuthSessionStore } from '../store/useAuthSessionStore';

const mocks = vi.hoisted(() => ({
  replace: vi.fn(), logout: vi.fn(), deleteMyAccount: vi.fn(), success: vi.fn(), error: vi.fn(),
}));
vi.mock('next/navigation', () => ({ useRouter: () => mocks }));
vi.mock('sonner', () => ({ toast: mocks }));
vi.mock('../api/memberApi', () => ({ defaultMemberRepository: mocks }));
vi.mock('@/shared/api', () => ({ USE_MOCK: false }));
vi.mock('@/features/journey-curator/public/history', () => ({ resetConversationCache: vi.fn() }));

beforeEach(() => {
  vi.resetAllMocks();
  useAuthSessionStore.getState().applyProfile({ id: 'member', displayName: '여행자' });
});
afterEach(cleanup);

it.each(['logout', 'deleteAccount'] as const)('keeps the session on %s failure', async (method) => {
  mocks.logout.mockRejectedValue(new Error());
  mocks.deleteMyAccount.mockRejectedValue(new Error());
  const { result } = renderHook(useAuth);
  await act(() => result.current[method]());
  expect(result.current.isLoggedIn).toBe(true);
  expect(mocks.error).toHaveBeenCalled();
  expect(mocks.success).not.toHaveBeenCalled();
  expect(mocks.replace).not.toHaveBeenCalled();
});

it('clears private state only after a deletion receipt without a second logout', async () => {
  mocks.deleteMyAccount.mockResolvedValue({ status: 'DELETING' });
  sessionStorage.setItem('onmaru_pending_save_v1', 'pending');
  const { result } = renderHook(useAuth);
  await act(() => result.current.deleteAccount());
  expect(mocks.logout).not.toHaveBeenCalled();
  expect(sessionStorage.getItem('onmaru_pending_save_v1')).toBeNull();
  expect(mocks.replace).toHaveBeenCalledWith('/');
});

it('clears this tab when another tab confirms logout', () => {
  renderHook(useSessionEndSync);
  act(() => { window.dispatchEvent(new StorageEvent('storage', { key: 'onmaru.sessionEnded', newValue: '1' })); });
  expect(useAuthSessionStore.getState().user).toBeNull();
  expect(mocks.logout).not.toHaveBeenCalled();
});

it('logs out locally after server confirmation and signals other tabs', async () => {
  localStorage.removeItem('onmaru.sessionEnded');
  const { result } = renderHook(useAuth);
  await act(() => result.current.logout());
  expect(result.current.isLoggedIn).toBe(false);
  expect(localStorage.getItem('onmaru.sessionEnded')).toBeTruthy();
  expect(mocks.deleteMyAccount).not.toHaveBeenCalled();
});
