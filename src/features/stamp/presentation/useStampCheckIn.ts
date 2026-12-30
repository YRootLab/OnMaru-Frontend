'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { isOnmaruApiError } from '@/shared/api/errors';
import { runHanokCheckIn } from '../application/checkInHanok';
import { resolveAwardStamps, stampErrorMessage, stampRetryAfter } from '../domain/stampRules';
import { browserPositionProvider, GeolocationClientError } from '../infrastructure/browserGeolocation';
import { getStampClientSession } from '../infrastructure/stampClientSession';
import { defaultStampRepository } from '../infrastructure/stampRepository';
import { executeStampCheckIn } from './stampCheckInController';
import { refreshStampRewardsAfterActivity } from './useStampRewards';
import { useStampSession } from './useStampSession';
import { useStampStore } from './useStampStore';

export function useStampCheckIn() {
  const { user, isLoading: authLoading, isLoggedIn, loginWithKakao } = useAuth();
  const accountId = user?.id;
  const { refreshBook } = useStampSession({ authLoading, loggedIn: isLoggedIn, accountId });
  const pending = useRef(false);
  const [checkingIn, setCheckingIn] = useState(false);
  const [unavailablePlaceId, setUnavailablePlaceId] = useState<string | null>(null);
  const [retryAt, setRetryAt] = useState<number | null>(null);

  useEffect(() => {
    if (!retryAt) return;
    const timer = window.setTimeout(() => setRetryAt(null), Math.max(0, retryAt - Date.now()));
    return () => window.clearTimeout(timer);
  }, [retryAt]);
  useEffect(() => { setRetryAt(null); }, [accountId]);

  const checkIn = useCallback(async (placeId: string, beforeLogin?: () => void) => {
    if (pending.current || authLoading || (retryAt && Date.now() < retryAt)) return;
    const signal = getStampClientSession(accountId);
    if (isLoggedIn && !signal) return;
    pending.current = true;
    setCheckingIn(true);
    try {
      const outcome = await executeStampCheckIn({
        loggedIn: isLoggedIn,
        placeId,
        signal: signal ?? undefined,
        runCheckIn: (targetPlaceId) => runHanokCheckIn(targetPlaceId, {
          repository: defaultStampRepository,
          positionProvider: browserPositionProvider,
          createId: () => crypto.randomUUID(),
          signal: signal ?? undefined,
        }),
        recordSuccess: (targetPlaceId, summary) => useStampStore.getState().recordSuccessfulCheckIn(targetPlaceId, summary),
        refreshBook,
        resolveAwards: (response) => resolveAwardStamps(useStampStore.getState().catalog, response.newAwards),
        enqueueAwards: (awards) => useStampStore.getState().enqueueAwards(awards),
        claimCelebration: (checkInId) => useStampStore.getState().claimCelebration(checkInId),
      });

      if (signal?.aborted) return;
      switch (outcome.kind) {
        case 'login-required':
          beforeLogin?.();
          loginWithKakao();
          break;
        case 'duplicate':
          toast.success('이미 이번 방문을 기록했어요.');
          break;
        case 'awarded':
          toast.success(`새로운 수결 ${outcome.awardCount}개를 획득했어요!`);
          void refreshStampRewardsAfterActivity(accountId);
          break;
        case 'recorded':
          toast.success('방문을 기록했어요.');
          void refreshStampRewardsAfterActivity(accountId);
          break;
      }
      return outcome.kind;
    } catch (error) {
      if (signal?.aborted) return;
      const stampError = isOnmaruApiError(error) || error instanceof GeolocationClientError
        ? error
        : { code: 'SERVICE_UNAVAILABLE', requestId: null };
      if (stampError.code === 'NOT_FOUND') setUnavailablePlaceId(placeId);
      if (stampError.code === 'IDEMPOTENCY_CONFLICT') void refreshBook().catch(() => undefined);
      setRetryAt(stampRetryAfter(stampError, Date.now()));
      toast.error(stampErrorMessage(stampError));
      if (isOnmaruApiError(error) && error.status === 401) {
        beforeLogin?.();
        loginWithKakao();
      }
      return stampError.code;
    } finally {
      pending.current = false;
      setCheckingIn(false);
    }
  }, [accountId, authLoading, isLoggedIn, loginWithKakao, refreshBook, retryAt]);

  return { checkIn, checkingIn, retryAt, isUnavailable: (placeId: string) => unavailablePlaceId === placeId };
}
