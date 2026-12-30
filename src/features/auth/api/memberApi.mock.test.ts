import { afterEach, expect, it, vi } from 'vitest';
import { defaultMemberRepository } from './memberApi';
import { useAuthSessionStore } from '../store/useAuthSessionStore';

vi.mock('@/shared/api', async (importOriginal) => ({
  ...await importOriginal<typeof import('@/shared/api')>(),
  USE_MOCK: true,
}));

afterEach(() => useAuthSessionStore.getState().reset());

it('reads the active mock profile on each request and forgets it on logout', async () => {
  const session = useAuthSessionStore.getState();
  session.applyProfile({ id: 'test', displayName: 'User', characterId: 'CHARACTER_02' });
  await expect(defaultMemberRepository.getMyProfile()).resolves.toMatchObject({
    id: 'test', displayName: 'User', characterId: 'CHARACTER_02',
  });
  await expect(defaultMemberRepository.updateMyProfile({ displayName: 'Updated' })).resolves.toMatchObject({
    id: 'test', displayName: 'Updated', characterId: 'CHARACTER_02', onboardingCompleted: true,
  });
  session.clear();
  await expect(defaultMemberRepository.getMyProfile()).resolves.toMatchObject({
    id: 'mock_guest', characterId: 'CHARACTER_01',
  });
});
