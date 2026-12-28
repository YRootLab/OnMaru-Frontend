import { describe, expect, it } from 'vitest';
import type { StampRewardProgress } from './models';
import { claimEquipFor, daysUntilNextReward, newlyAvailableRewardCodes } from './rewardRules';

const before: StampRewardProgress = {
  visitDays: 29,
  creditedToday: false,
  rewards: [
    { code: 'smile_profile', slot: 'PROFILE', requiredDays: 30, state: 'LOCKED', claimedAt: null, equipped: false },
    { code: 'hanok_cover', slot: 'COVER', requiredDays: 90, state: 'LOCKED', claimedAt: null, equipped: false },
    { code: 'travel_postcard', slot: 'POSTCARD', requiredDays: 120, state: 'LOCKED', claimedAt: null, equipped: false },
  ],
};
const available: StampRewardProgress = {
  ...before,
  visitDays: 30,
  creditedToday: true,
  rewards: before.rewards.map((reward) => reward.code === 'smile_profile'
    ? { ...reward, state: 'AVAILABLE' as const }
    : reward),
};

describe('delivered reward progression fixtures', () => {
  it('detects the 29-to-30 transition and next target', () => {
    expect(daysUntilNextReward(before)).toBe(1);
    expect(newlyAvailableRewardCodes(before, available)).toEqual(['smile_profile']);
    expect(daysUntilNextReward(available)).toBe(60);
  });

  it('claims profile and cover with equip, but keeps postcard unequipped', () => {
    expect(claimEquipFor({ slot: 'PROFILE' })).toBe(true);
    expect(claimEquipFor({ slot: 'COVER' })).toBe(true);
    expect(claimEquipFor({ slot: 'POSTCARD' })).toBe(false);
  });
});
