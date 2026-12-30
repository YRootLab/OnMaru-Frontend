import { apiRequest, type ApiRequestOptions } from '@/shared/api';
import { isOnmaruApiError } from '@/shared/api/errors';
import type { JourneyCredits } from '../application/creditsRepository';

export type { JourneyCredits } from '../application/creditsRepository';

type RequestFn = <T>(path: string, options?: ApiRequestOptions) => Promise<T>;

export async function getJourneyCredits(request: RequestFn = apiRequest): Promise<JourneyCredits> {
  const result = await request<JourneyCredits>('/me/journey-credits', { method: 'GET', cache: 'no-store' });
  if (!Number.isInteger(result.remainingMonthlyCredits) || result.remainingMonthlyCredits < 0) {
    throw new Error('Invalid journey credits response');
  }
  return result;
}

export function isGuestCreditsError(error: unknown): boolean {
  return isOnmaruApiError(error) && error.status === 401;
}

export function isCreditsUnavailableError(error: unknown): boolean {
  return isOnmaruApiError(error) && error.status === 503;
}
