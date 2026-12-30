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

/** 시각적 글자(grapheme) 수를 센다 — 이모지(😀, 🇰🇷 등)가 UTF-16 길이로 2~4자로 계산되는 우회를 방지한다. */
export function countGraphemes(text: string): number {
  if (!text) return 0;
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('ko', { granularity: 'grapheme' });
    let count = 0;
    for (const _ of segmenter.segment(text)) {
      count += 1;
    }
    return count;
  }
  return Array.from(text).length;
}

export function isValidOnboardingNickname(nickname: string): boolean {
  const len = countGraphemes(nickname.trim());
  return len >= 2 && len <= 20;
}
