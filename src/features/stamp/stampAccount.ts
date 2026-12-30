'use client';

import { runHanokCheckIn } from './application/checkInHanok';
import { loadPersonalStampBook } from './application/loadStampBook';
import { createStampRewardActions, stampRewardsEnabled } from './application/rewardFeature';
import { browserPositionProvider, GeolocationClientError } from './infrastructure/browserGeolocation';
import { browserLegacyStampStorage } from './infrastructure/legacyStampStorage';
import { getStampClientSession, subscribeStampAccountChange } from './infrastructure/stampClientSession';
import { defaultStampRepository } from './infrastructure/stampRepository';

const createId = () => crypto.randomUUID();

export const stampAccount = {
  session: getStampClientSession,
  onChange: subscribeStampAccountChange,
  loadBook: (signal: AbortSignal) =>
    loadPersonalStampBook(defaultStampRepository, browserLegacyStampStorage, signal),
  checkIn: (placeId: string, signal?: AbortSignal) => runHanokCheckIn(placeId, {
    repository: defaultStampRepository,
    positionProvider: browserPositionProvider,
    createId,
    signal,
  }),
  isPositionError: (error: unknown): error is GeolocationClientError => error instanceof GeolocationClientError,
  rewards(accountId: string | null | undefined) {
    const signal = getStampClientSession(accountId);
    if (!stampRewardsEnabled || !signal) return null;
    return { signal, actions: createStampRewardActions(defaultStampRepository, { enabled: true, signal, createId }) };
  },
};

export function readStampBook(signal: AbortSignal) {
  return defaultStampRepository.getMyStampBook(signal);
}
