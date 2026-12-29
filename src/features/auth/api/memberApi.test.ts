import { describe, expect, it, vi } from 'vitest';

// 이 파일은 HTTP repository 계약을 검증하며 로컬 mock-mode 환경과 독립적이다.
vi.mock('@/lib/api/client', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/lib/api/client')>(),
  USE_MOCK: false,
}));
import { createMemberRepository } from './memberApi';

describe('member repository (FE #97)', () => {
  it('calls the backend contract paths with csrf on mutations', async () => {
    const calls: Array<{ path: string; options: unknown }> = [];
    const repository = createMemberRepository((async (path: string, options: unknown) => {
      calls.push({ path, options });
      return undefined as never;
    }) as never);

    await repository.getMyProfile();
    await repository.updateMyProfile({ displayName: '한옥 산책자', characterId: 'CHARACTER_01', backgroundId: 'BACKGROUND_01' });
    await repository.deleteMyAccount();
    await repository.logout();

    expect(calls).toEqual([
      { path: '/members/me', options: { method: 'GET', cache: 'no-store' } },
      { path: '/members/me', options: { method: 'PATCH', body: { displayName: '한옥 산책자', characterId: 'CHARACTER_01', backgroundId: 'BACKGROUND_01' }, csrf: true } },
      { path: '/members/me', options: { method: 'DELETE', csrf: true } },
      { path: '/auth/logout', options: { method: 'POST', csrf: true } },
    ]);
  });

  it('ignores a stale mock session when the backend API is configured', async () => {
    const sessionStorage = { getItem: vi.fn(() => '1') };
    vi.stubGlobal('window', { sessionStorage });
    const profile = { id: 'member-1', displayName: 'Server member' };
    const request = vi.fn(async () => profile);
    const repository = createMemberRepository(request as never);

    try {
      await expect(repository.getMyProfile()).resolves.toEqual(profile);
      expect(request).toHaveBeenCalledWith('/members/me', { method: 'GET', cache: 'no-store' });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('returns the 202 deletion receipt from DELETE /members/me', async () => {
    const repository = createMemberRepository((async () => ({
      status: 'DELETING',
    })) as never);

    await expect(repository.deleteMyAccount()).resolves.toEqual({ status: 'DELETING' });
  });

  it('checks nickname availability via GET /members/nickname/check with no-store cache (OnMaru-backend#640)', async () => {
    const calls: Array<{ path: string; options: unknown }> = [];
    const repository = createMemberRepository((async (path: string, options: unknown) => {
      calls.push({ path, options });
      return { available: true };
    }) as never);

    const result = await repository.checkNicknameAvailability('새로운닉네임');

    expect(calls).toEqual([
      {
        path: '/members/nickname/check',
        options: {
          method: 'GET',
          params: { value: '새로운닉네임' },
          cache: 'no-store',
        },
      },
    ]);
    expect(result).toEqual({ available: true });
  });
});

describe('onboarding response contract (#844)', () => {
  it.each([true, false, undefined])('preserves server completion %s on GET and PATCH', async (onboardingCompleted) => {
    const response = { id: 'm-1', displayName: '여행자', ...(onboardingCompleted === undefined ? {} : { onboardingCompleted }) };
    const repository = createMemberRepository((async () => response) as never);
    expect(await repository.getMyProfile()).toEqual(response);
    expect(await repository.updateMyProfile({ displayName: '새닉네임' })).toEqual(response);
  });
  it.each(['true', null, 1])('rejects malformed completion %s rather than using a legacy fallback', async (onboardingCompleted) => {
    const repository = createMemberRepository((async () => ({ id: 'm-1', displayName: '여행자', onboardingCompleted })) as never);
    await expect(repository.getMyProfile()).rejects.toThrow();
    await expect(repository.updateMyProfile({ displayName: '새닉네임' })).rejects.toThrow();
  });
});
