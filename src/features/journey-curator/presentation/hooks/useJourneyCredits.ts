'use client';

import { useCallback, useEffect, useState } from 'react';
import type { CreditsRepository, JourneyCredits } from '../../application/creditsRepository';
import { creditsRepository } from '../../journeyDependencies';

export type JourneyCreditsState = { credits: JourneyCredits | null; loading: boolean; unavailable: boolean; guest: boolean };

export function useJourneyCredits(enabled = true, repository: CreditsRepository = creditsRepository) {
  const [state, setState] = useState<JourneyCreditsState>({ credits: null, loading: true, unavailable: false, guest: false });
  const refresh = useCallback(async () => {
    if (!enabled) return;
    setState((current) => ({ ...current, loading: true }));
    try {
      const credits = await repository.getBalance();
      setState({ credits, loading: false, unavailable: false, guest: false });
    } catch (error) {
      setState({ credits: null, loading: false, unavailable: repository.isUnavailableError(error), guest: repository.isGuestError(error) });
    }
  }, [enabled, repository]);
  useEffect(() => { void refresh(); }, [refresh]);
  return { ...state, refresh };
}
