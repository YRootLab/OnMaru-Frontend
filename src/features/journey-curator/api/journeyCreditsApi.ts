import { apiRequest, type ApiRequestOptions } from '@/lib/api/client';
import { isOnmaruApiError } from '@/lib/api/errors';

export type JourneyCredits = {
  period: string;
  remainingMonthlyCredits: number;
  nextResetDate: string;
};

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
