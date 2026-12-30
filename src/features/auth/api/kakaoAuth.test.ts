import { beforeEach, describe, expect, it } from 'vitest';
import { resetApiClientForTests } from '@/lib/api/client';
import { buildBackendKakaoLoginUrl, providerUrl } from './kakaoAuth';

describe('buildBackendKakaoLoginUrl (FE 카카오 로그인 가이드 §1-1)', () => {
  beforeEach(() => {
    resetApiClientForTests({ baseUrl: 'http://localhost:8080' });
  });

  it('preserves the Google return query and exploration', () => {
    const url = new URL(providerUrl('google', '/ko/planner?days=2&start=1', 'exp'));
    expect(url.pathname).toBe('/auth/google/login');
    expect(url.searchParams.get('returnTo')).toBe('/ko/planner?days=2&start=1');
    expect(url.searchParams.get('explorationId')).toBe('exp');
  });

  it('builds the backend login start url with returnTo', () => {
    expect(buildBackendKakaoLoginUrl('/discover')).toBe(
      'http://localhost:8080/auth/kakao/login?returnTo=%2Fdiscover'
    );
  });

  it('appends explorationId for guest exploration succession', () => {
    const url = new URL(buildBackendKakaoLoginUrl('/discover', 'exp-uuid'));
    expect(url.pathname).toBe('/auth/kakao/login');
    expect(url.searchParams.get('returnTo')).toBe('/discover');
    expect(url.searchParams.get('explorationId')).toBe('exp-uuid');
  });
});
it('opens the localized provider chooser with the complete return path when enabled', async () => {
  const { vi } = await import('vitest');
  vi.stubEnv('NEXT_PUBLIC_GOOGLE_LOGIN_ENABLED', 'true');
  vi.resetModules();
  try {
    const { buildLoginUrl } = await import('./kakaoAuth');
    const url = new URL(buildLoginUrl('/ko/planner?days=2&start=1'), 'https://example.org');
    expect(url.pathname).toBe('/ko/auth/login');
    expect(url.searchParams.get('returnTo')).toBe('/ko/planner?days=2&start=1');
  } finally {
    vi.unstubAllEnvs();
    vi.resetModules();
  }
});
