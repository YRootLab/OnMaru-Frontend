import { describe, expect, it } from 'vitest';
import { profileRewardSummary } from './profileRewardSummary';
import type { StampRewardProgress } from './models';
const progress = (days: number): StampRewardProgress => ({
  visitDays: days, creditedToday: true,
  rewards: [
    { code: 'smile_profile', slot: 'PROFILE', requiredDays: 30, state: 'LOCKED', claimedAt: null, equipped: false },
    { code: 'hanok_cover', slot: 'COVER', requiredDays: 90, state: 'LOCKED', claimedAt: null, equipped: false },
    { code: 'travel_postcard', slot: 'POSTCARD', requiredDays: 120, state: 'LOCKED', claimedAt: null, equipped: false },
  ],
});
describe('마이페이지 함께한 날', () => {
  it('첫 방문과 보상 직전의 남은 일수를 표시한다', () => {
    expect(profileRewardSummary(progress(0))).toMatchObject({ remainingDays: 30, ratio: 0 });
    expect(profileRewardSummary(progress(29))).toMatchObject({ remainingDays: 1, detail: '1일 더 함께하면 만나요' });
  });
  it('미수령 보상을 유지하고 수령 후 다음 목표로 이동한다', () => {
    const p = progress(30); p.rewards[0].state = 'AVAILABLE';
    expect(profileRewardSummary(p)).toMatchObject({ remainingDays: 0, detail: '지금 받을 수 있어요', ratio: 1 });
    p.rewards[0].state = 'CLAIMED';
    expect(profileRewardSummary(p)).toMatchObject({ remainingDays: 60, name: '한옥마을 수결첩 표지' });
  });
  it('모든 선물 수령 후에도 적립일을 유지한다', () => {
    const p = progress(123); p.rewards.forEach(r => { r.state = 'CLAIMED'; });
    expect(profileRewardSummary(p)).toMatchObject({ days: 123, name: '모든 선물을 모았어요', ratio: 1 });
  });
});
