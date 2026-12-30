// @vitest-environment jsdom
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { StampVisitTracker } from './StampVisitTracker';

const state = vi.hoisted(() => ({
  user: null as { id: string } | null,
  request: vi.fn(),
  refresh: vi.fn(),
}));
vi.mock('@/features/auth/public/session', () => ({
  useAuthSessionStore: (select: (s: { user: typeof state.user }) => unknown) => select({ user: state.user }),
}));
vi.mock('../visitAccount', () => ({ recordAppVisit: state.request, appVisitsEnabled: true }));
vi.mock('../application/rewardFeature', () => ({ stampRewardsEnabled: true }));
vi.mock('./useStampRewards', () => ({ refreshStampRewardsAfterActivity: state.refresh }));
afterEach(() => { cleanup(); vi.clearAllMocks(); state.user = null; });

it('로그인한 회원만 적립하고 포커스 반복은 같은 날 추가 요청을 보내지 않는다', async () => {
  state.request.mockResolvedValue({});
  const view = render(<StampVisitTracker />);
  expect(state.request).not.toHaveBeenCalled();
  state.user = { id: 'first' };
  view.rerender(<StampVisitTracker />);
  await waitFor(() => expect(state.refresh).toHaveBeenCalledWith('first'));
  act(() => { window.dispatchEvent(new Event('focus')); window.dispatchEvent(new Event('online')); });
  await act(async () => {});
  expect(state.request).toHaveBeenCalledTimes(1);
  expect(state.request.mock.calls[0][0]).toBeInstanceOf(AbortSignal);
});

it('계정이 바뀌면 이전 요청을 취소하고 새 계정 방문을 별도로 적립한다', async () => {
  let resolveOld!: () => void;
  state.request.mockImplementationOnce(() => new Promise<void>(resolve => { resolveOld = resolve; }))
    .mockResolvedValue({});
  state.user = { id: 'first' };
  const view = render(<StampVisitTracker />);
  await waitFor(() => expect(state.request).toHaveBeenCalledTimes(1));
  const oldSignal = state.request.mock.calls[0][0] as AbortSignal;
  state.user = { id: 'second' };
  view.rerender(<StampVisitTracker />);
  await waitFor(() => expect(state.refresh).toHaveBeenCalledWith('second'));
  expect(oldSignal.aborted).toBe(true);
  await act(async () => { resolveOld(); });
  expect(state.refresh).not.toHaveBeenCalledWith('first');
});
