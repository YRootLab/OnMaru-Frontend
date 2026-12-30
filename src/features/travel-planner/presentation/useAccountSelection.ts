import { useState } from 'react';
import type { Trip } from '@/features/planner/application/planner';

type Selection = Trip | string | undefined;

export function useAccountSelection(initialPlanId?: string) {
  const [account, setAccount] = useState<Selection>(initialPlanId);

  function chooseAccount(next: Selection) {
    const url = new URL(window.location.href);
    const id = typeof next === 'string' ? next : next?.planId;
    if (id) url.searchParams.set('planId', id);
    else url.searchParams.delete('planId');
    // Creation/login continuation parameters must not reopen a stale dialog on reload.
    for (const key of ['newTrip', 'start', 'days']) url.searchParams.delete(key);
    window.history.replaceState(window.history.state, '', url);
    setAccount(next);
  }

  return [account, chooseAccount] as const;
}
