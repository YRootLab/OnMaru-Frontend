import { apiRequest } from '@/shared/api';

export type Session = { state: 'guest' | 'member' } | { state: 'qa'; id: string };

export function readSession(signal?: AbortSignal) {
  return apiRequest<Session>('/atelier/session', {
    auth: false, cache: 'no-store', retry: false, signal,
  });
}
