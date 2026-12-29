import type { StampReward, StampRewardCode, StampRewardProgress } from './models';

export function daysUntilNextReward(progress: StampRewardProgress): number {
  const next = progress.rewards.find((reward) => reward.state === 'LOCKED');
  return next ? Math.max(0, next.requiredDays - progress.visitDays) : 0;
}

export function newlyAvailableRewardCodes(
  previous: StampRewardProgress | null,
  next: StampRewardProgress,
): StampRewardCode[] {
  const before = new Map(previous?.rewards.map((reward) => [reward.code, reward.state]) ?? []);
  return next.rewards
    .filter((reward) => reward.state === 'AVAILABLE' && before.get(reward.code) !== 'AVAILABLE')
    .map((reward) => reward.code);
}

export function claimEquipFor(reward: Pick<StampReward, 'slot'>): boolean {
  return reward.slot !== 'POSTCARD';
}
