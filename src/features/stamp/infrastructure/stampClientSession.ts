'use client';

import { useAuthSessionStore } from '@/features/auth/store/useAuthSessionStore';
import { resetApiCsrfToken } from '@/lib/api/client';

let session = new AbortController();
const accountListeners = new Set<() => void>();

useAuthSessionStore.subscribe((state, previous) => {
  if (state.user?.id === previous.user?.id) return;
  session.abort();
  session = new AbortController();
  resetApiCsrfToken();
  accountListeners.forEach((listener) => listener());
});

export function getStampClientSession(accountId: string | null | undefined): AbortSignal | null {
  return accountId && useAuthSessionStore.getState().user?.id === accountId ? session.signal : null;
}

export function subscribeStampAccountChange(listener: () => void) {
  accountListeners.add(listener);
  return () => { accountListeners.delete(listener); };
}
