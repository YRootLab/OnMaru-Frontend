'use client';

import { useCallback, useState } from 'react';
import { useAuthSessionStore } from '@/features/auth/store/useAuthSessionStore';
import { refreshStampRewardsAfterActivity } from '@/features/stamp/presentation/useStampRewards';
import { defaultVisitReviewRepository } from '../infrastructure/visitReviewRepository';
import { createVisitReviewWarmth } from '../application/visitReviewUseCases';

type CreateInput = Parameters<typeof createVisitReviewWarmth>[1];

export function useCreateVisitReview() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<unknown>(null);

  const create = useCallback(async (input: CreateInput) => {
    setLoading(true);
    setError(null);
    const accountId = useAuthSessionStore.getState().user?.id;
    try {
      const review = await createVisitReviewWarmth(defaultVisitReviewRepository, input);
      void refreshStampRewardsAfterActivity(accountId);
      return review;
    } catch (nextError) {
      setError(nextError);
      throw nextError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { create, loading, error };
}
