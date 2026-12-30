import { afterEach, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it('운영에서 API 주소가 비어도 모의 로그인 핸들러로 전환하지 않는다', async () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('NEXT_PUBLIC_API_URL', '');
  vi.resetModules();
  const { USE_MOCK, registerMockHandler, apiRequest } = await import('./client');
  const fake = vi.fn();
  registerMockHandler('GET /members/me', fake);
  expect(USE_MOCK).toBe(false);
  await expect(apiRequest('/members/me')).rejects.toThrow('API base URL');
  expect(fake).not.toHaveBeenCalled();
});
