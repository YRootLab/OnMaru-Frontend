import { apiRequest } from '@/shared/api';

export function recordAppVisit(signal: AbortSignal) {
  return apiRequest('/me/stamp-rewards/visit', {
    method: 'POST', body: {}, csrf: true,
    idempotencyKey: crypto.randomUUID(), signal,
  });
}
