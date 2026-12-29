import type { StampRepository } from './ports';
import type {
  EquipableStampRewardSlot,
  StampEligibilityResponse,
  StampListeningRequest,
  StampListeningResponse,
  StampRewardCode,
  StampRewardProgress,
} from '../domain/models';

export interface StampRewardFeatureConfig {
  enabled: boolean;
  createId: () => string;
  signal?: AbortSignal;
}

export const stampRewardsEnabled = process.env.NEXT_PUBLIC_STAMP_REWARDS_ENABLED === 'true';

export function createStampRewardActions(
  repository: Pick<StampRepository,
    'getEligibility' | 'getRewards' | 'claimReward' | 'setRewardEquipment' | 'trackListening'>,
  config: StampRewardFeatureConfig,
) {
  const whenEnabled = <T>(operation: () => Promise<T>): Promise<T | null> => (
    config.enabled ? operation() : Promise.resolve(null)
  );
  const write = <T>(send: (key: string, signal?: AbortSignal) => Promise<T>) => whenEnabled(() => {
    config.signal?.throwIfAborted();
    return send(config.createId(), config.signal);
  });

  return {
    getEligibility(placeIds: string[]): Promise<StampEligibilityResponse | null> {
      return whenEnabled(() => repository.getEligibility(placeIds));
    },
    getRewards(): Promise<StampRewardProgress | null> {
      return whenEnabled(() => config.signal ? repository.getRewards(config.signal) : repository.getRewards());
    },
    claimReward(code: StampRewardCode, equip: boolean): Promise<StampRewardProgress | null> {
      const claimEquip = equip && code !== 'travel_postcard';
      return write((key, signal) => signal
        ? repository.claimReward(code, claimEquip, key, signal)
        : repository.claimReward(code, claimEquip, key));
    },
    setEquipment(
      slot: EquipableStampRewardSlot,
      code: StampRewardCode | null,
    ): Promise<StampRewardProgress | null> {
      return write((key, signal) => signal
        ? repository.setRewardEquipment(slot, code, key, signal)
        : repository.setRewardEquipment(slot, code, key));
    },
    trackListening(body: StampListeningRequest): Promise<StampListeningResponse | null> {
      const payload = Object.freeze({ ...body });
      return write((key, signal) => signal
        ? repository.trackListening(payload, key, signal)
        : repository.trackListening(payload, key));
    },
  };
}
