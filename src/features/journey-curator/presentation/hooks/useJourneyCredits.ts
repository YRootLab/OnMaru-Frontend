'use client';

import { useCallback, useEffect, useState } from 'react';
import { getJourneyCredits, isCreditsUnavailableError, isGuestCreditsError, type JourneyCredits } from '../../api/journeyCreditsApi';

export type JourneyCreditsState = { credits: JourneyCredits | null; loading: boolean; unavailable: boolean; guest: boolean };

export function useJourneyCredits() {
  const [state, setState] = useState<JourneyCreditsState>({ credits: null, loading: true, unavailable: false, guest: false });
  const refresh = useCallback(async () => {
    setState((current) => ({ ...current, loading: true }));
    try {
      const credits = await getJourneyCredits();
      setState({ credits, loading: false, unavailable: false, guest: false });
    } catch (error) {
      setState({ credits: null, loading: false, unavailable: isCreditsUnavailableError(error), guest: isGuestCreditsError(error) });
    }
  }, []);
  useEffect(() => { void refresh(); }, [refresh]);
  return { ...state, refresh };
}
