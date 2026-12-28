import { afterEach, describe, expect, it } from 'vitest';
import { useAuthSessionStore } from '@/features/auth/store/useAuthSessionStore';
import { getStampClientSession } from './stampClientSession';

afterEach(() => useAuthSessionStore.getState().reset());

describe('private stamp session scope', () => {
  it('aborts the old account on switch, logout, and same-account login', () => {
    const auth = useAuthSessionStore.getState();
    auth.applyProfile({ id: 'a', displayName: 'A' });
    const first = getStampClientSession('a')!;
    expect(first.aborted).toBe(false);
    auth.applyProfile({ id: 'b', displayName: 'B' });
    expect(first.aborted).toBe(true);
    expect(getStampClientSession('a')).toBeNull();
    const second = getStampClientSession('b')!;
    auth.clear();
    expect(second.aborted).toBe(true);
    expect(getStampClientSession('b')).toBeNull();
    auth.applyProfile({ id: 'b', displayName: 'B' });
    expect(getStampClientSession('b')).not.toBe(second);
  });
});
