import { describe, expect, it, vi } from 'vitest';
import { isOnboardingComplete, rememberLegacyOnboarding } from './onboarding';

describe('server onboarding authority (#844)', () => {
  it.each([true, false])('uses explicit server %s without reading browser storage', (completed) => {
    const read = vi.fn(() => { throw new Error('unavailable'); });
    expect(isOnboardingComplete({ id: 'm-1', onboardingCompleted: completed }, { getItem: read })).toBe(completed);
    expect(read).not.toHaveBeenCalled();
  });
  it.each([['1', true], [null, false]])('falls back only for an older server (%s)', (stored, expected) => {
    expect(isOnboardingComplete({ id: 'm-1' }, { getItem: () => stored })).toBe(expected);
  });
  it('does not infer completion when legacy storage cannot be read', () => {
    expect(isOnboardingComplete({ id: 'm-1' }, { getItem: () => { throw new Error('blocked'); } })).toBe(false);
  });
  it.each([true, false])('does not create local completion for server %s', (completed) => {
    const setItem = vi.fn();
    rememberLegacyOnboarding({ id: 'm-1', onboardingCompleted: completed }, { setItem });
    expect(setItem).not.toHaveBeenCalled();
  });
  it('keeps the old server success fallback scoped to the returned member', () => {
    const setItem = vi.fn();
    rememberLegacyOnboarding({ id: 'm-1' }, { setItem });
    expect(setItem).toHaveBeenCalledWith('onmaru_onboarding_v1_m-1', '1');
  });
});
