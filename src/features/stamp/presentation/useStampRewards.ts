'use client';

import { useEffect } from 'react';
import { create } from 'zustand';
import { useAuthSessionStore } from '@/features/auth/store/useAuthSessionStore';
import { createStampRewardActions, stampRewardsEnabled } from '../application/rewardFeature';
import { claimEquipFor, newlyAvailableRewardCodes } from '../domain/rewardRules';
import type { EquipableStampRewardSlot, StampReward, StampRewardCode, StampRewardProgress } from '../domain/models';
import { getStampClientSession, subscribeStampAccountChange } from '../infrastructure/stampClientSession';
import { defaultStampRepository } from '../infrastructure/stampRepository';

const initial = {
  progress: null as StampRewardProgress | null,
  loading: false,
  error: false,
  pendingGift: null as StampRewardCode | null,
  writing: false,
};

const useRewardState = create(() => initial);
let pendingRead: { signal: AbortSignal; version: number; promise: Promise<void> } | undefined;
subscribeStampAccountChange(() => {
  pendingRead = undefined;
  useRewardState.setState(initial);
});

export function getStampRewardActions(accountId: string | null | undefined) {
  const signal = getStampClientSession(accountId);
  if (!stampRewardsEnabled || !signal) return null;
  return { signal, actions: createStampRewardActions(defaultStampRepository, {
    enabled: true,
    signal,
    createId: () => crypto.randomUUID(),
  }) };
}

let readVersion = 0;

function refresh(accountId: string | null | undefined, afterActivity = false): Promise<void> {
  const client = getStampRewardActions(accountId);
  if (!client) return Promise.resolve();
  const { signal } = client;
  // Activity invalidates pre-activity reads. Ordinary consumers can join the newest read.
  if (!afterActivity && pendingRead?.signal === signal && pendingRead.version === readVersion) {
    return pendingRead.promise;
  }
  const version = ++readVersion;
  const promise = readRewards(client, version, afterActivity).finally(() => {
    if (pendingRead?.version === version) pendingRead = undefined;
  });
  pendingRead = { signal, version, promise };
  return promise;
}

async function readRewards(
  { actions, signal }: NonNullable<ReturnType<typeof getStampRewardActions>>,
  version: number,
  afterActivity: boolean,
) {
  useRewardState.setState({ loading: true, error: false });
  try {
    const progress = await actions.getRewards();
    if (!progress || signal.aborted || version !== readVersion) return;
    useRewardState.setState((state) => ({
      progress,
      pendingGift: afterActivity && state.progress
        ? newlyAvailableRewardCodes(state.progress, progress)[0] ?? state.pendingGift
        : state.pendingGift,
    }));
  } catch {
    if (!signal.aborted && version === readVersion) useRewardState.setState({ error: true });
  } finally {
    if (!signal.aborted && version === readVersion) useRewardState.setState({ loading: false });
  }
}

export function refreshStampRewardsAfterActivity(accountId: string | null | undefined) {
  return refresh(accountId, true);
}

export function refreshCurrentStampRewardsAfterActivity() {
  return refreshStampRewardsAfterActivity(useAuthSessionStore.getState().user?.id);
}

async function writeReward(
  accountId: string | null,
  operation: (actions: ReturnType<typeof createStampRewardActions>) => Promise<StampRewardProgress | null>,
) {
  const client = getStampRewardActions(accountId);
  if (!client || useRewardState.getState().writing) return false;
  const { actions, signal } = client;
  ++readVersion;
  useRewardState.setState({ writing: true, loading: false, error: false });
  try {
    const progress = await operation(actions);
    if (!progress || signal.aborted) return false;
    ++readVersion;
    useRewardState.setState({ progress, pendingGift: null, loading: false });
    // A replayed write can predate updates from another device.
    void refresh(accountId);
    return true;
  } catch {
    if (!signal.aborted) useRewardState.setState({ error: true });
    return false;
  } finally {
    if (!signal.aborted) useRewardState.setState({ writing: false });
  }
}

export function useStampRewards(accountId: string | null) {
  const state = useRewardState();
  useEffect(() => { void refresh(accountId); }, [accountId]);
  return {
    ...(accountId && stampRewardsEnabled ? state : initial),
    enabled: stampRewardsEnabled,
    refresh: () => refresh(accountId),
    dismissGift: () => useRewardState.setState({ pendingGift: null }),
    claim: (reward: StampReward) => writeReward(accountId, (actions) => actions.claimReward(reward.code, claimEquipFor(reward))),
    setEquipment: (slot: EquipableStampRewardSlot, code: StampRewardCode | null) => (
      writeReward(accountId, (actions) => actions.setEquipment(slot, code))
    ),
  };
}
