// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { refreshStampRewardsAfterActivity, useStampRewards } from './useStampRewards';

const session = vi.hoisted(() => ({
  controller: new AbortController(),
  reset: () => {},
  read: vi.fn(),
}));

vi.mock('../infrastructure/stampClientSession', () => ({
  getStampClientSession: () => session.controller.signal,
  subscribeStampAccountChange: (reset: () => void) => { session.reset = reset; },
}));
vi.mock('../infrastructure/stampRepository', () => ({ defaultStampRepository: {} }));
vi.mock('../application/rewardFeature', () => ({
  stampRewardsEnabled: true,
  createStampRewardActions: () => ({ getRewards: session.read }),
}));

afterEach(cleanup);

it('shares concurrent reads only until activity invalidation or a session change', async () => {
  const resolve: ((progress: unknown) => void)[] = [];
  session.read.mockImplementation(() => new Promise(done => resolve.push(done)));
  const a = renderHook(() => useStampRewards('a'));
  const b = renderHook(() => useStampRewards('a'));
  expect(session.read).toHaveBeenCalledTimes(1);
  act(() => { void refreshStampRewardsAfterActivity('a'); });
  expect(session.read).toHaveBeenCalledTimes(2);
  await act(async () => resolve[0]({ id: 'stale' }));
  expect(a.result.current.progress).toBeNull();
  a.unmount();
  b.unmount();
  session.controller.abort();
  session.controller = new AbortController();
  session.reset();
  const next = renderHook(() => useStampRewards('b'));
  expect(session.read).toHaveBeenCalledTimes(3);
  await act(async () => resolve[2]({ id: 'current' }));
  await act(async () => resolve[1]({ id: 'old' }));
  expect(next.result.current.progress).toEqual({ id: 'current' });
});
