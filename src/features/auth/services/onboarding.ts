interface OnboardingProfile { id: string; onboardingCompleted?: boolean }
const ONBOARDING_KEY = 'onmaru_onboarding_v1';

export function isOnboardingComplete(profile: OnboardingProfile, storage: Pick<Storage, 'getItem'>): boolean {
  if (typeof profile.onboardingCompleted === 'boolean') return profile.onboardingCompleted;
  try { return storage.getItem(`${ONBOARDING_KEY}_${profile.id}`) === '1'; } catch { return false; }
}

export function rememberLegacyOnboarding(profile: OnboardingProfile, storage: Pick<Storage, 'setItem'>): void {
  if (profile.onboardingCompleted !== undefined) return;
  try { storage.setItem(`${ONBOARDING_KEY}_${profile.id}`, '1'); } catch { /* storage is optional */ }
}
