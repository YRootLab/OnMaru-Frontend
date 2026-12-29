import { describe, expect, it, vi } from 'vitest';
import type { StampRewardProgress } from '../domain/models';
import { createStampRewardActions } from './rewardFeature';

const available: StampRewardProgress = {
  visitDays: 30,
  creditedToday: true,
  rewards: [
    { code: 'smile_profile', slot: 'PROFILE', requiredDays: 30, state: 'AVAILABLE', claimedAt: null, equipped: false },
    { code: 'hanok_cover', slot: 'COVER', requiredDays: 90, state: 'LOCKED', claimedAt: null, equipped: false },
    { code: 'travel_postcard', slot: 'POSTCARD', requiredDays: 120, state: 'LOCKED', claimedAt: null, equipped: false },
  ],
};

function repository() {
  return {
    getEligibility: vi.fn(async () => ({ items: [] })),
    getRewards: vi.fn(async () => available),
    claimReward: vi.fn(async () => available),
    setRewardEquipment: vi.fn(async () => available),
    trackListening: vi.fn(async (body) => ({
      ...body, startedAt: '2026-12-28T10:00:00Z', touchedAt: '2026-12-28T10:00:15Z', completed: false,
    })),
  };
}

describe('stamp reward feature gate', () => {
  it('defaults to no requests when disabled', async () => {
    const repo = repository();
    const actions = createStampRewardActions(repo, { enabled: false, createId: vi.fn() });
    await expect(actions.getRewards()).resolves.toBeNull();
    await expect(actions.claimReward('smile_profile', true)).resolves.toBeNull();
    await expect(actions.setEquipment('PROFILE', null)).resolves.toBeNull();
    await expect(actions.trackListening({ sessionId: 'test', storyId: 'story', positionSeconds: 0 })).resolves.toBeNull();
    expect(Object.values(repo).every((method) => method.mock.calls.length === 0)).toBe(true);
  });

  it('creates a fresh idempotency key for each new write', async () => {
    const repo = repository();
    const createId = vi.fn().mockReturnValueOnce('claim-key').mockReturnValueOnce('equip-key');
    const actions = createStampRewardActions(repo, { enabled: true, createId });
    await actions.claimReward('smile_profile', true);
    await actions.setEquipment('PROFILE', null);
    expect(repo.claimReward).toHaveBeenCalledWith('smile_profile', true, 'claim-key');
    expect(repo.setRewardEquipment).toHaveBeenCalledWith('PROFILE', null, 'equip-key');
  });

  it('stores postcards without equipment even when equip was requested', async () => {
    const repo = repository();
    const actions = createStampRewardActions(repo, { enabled: true, createId: () => 'postcard-key' });
    await actions.claimReward('travel_postcard', true);
    expect(repo.claimReward).toHaveBeenCalledWith('travel_postcard', false, 'postcard-key');
  });
});
