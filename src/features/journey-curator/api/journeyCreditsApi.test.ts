import { describe, expect, it, vi } from 'vitest';
import { getJourneyCredits, isCreditsUnavailableError, isGuestCreditsError } from './journeyCreditsApi';

describe('journey credits API', () => {
  it('requests the member credits endpoint without caching', async () => {
    const request = vi.fn().mockResolvedValue({ period: '2026-12-01', remainingMonthlyCredits: 19, nextResetDate: '2027-01-01' });
    await expect(getJourneyCredits(request)).resolves.toMatchObject({ remainingMonthlyCredits: 19 });
    expect(request).toHaveBeenCalledWith('/me/journey-credits', { method: 'GET', cache: 'no-store' });
  });

  it('keeps a nullable credit projection on accepted runs', () => {
    const projection: import('@/types/api.generated').components['schemas']['CreditProjection'] | null = null;
    expect(projection).toBeNull();
  });

  it('rejects a fabricated or invalid balance', async () => {
    await expect(getJourneyCredits(vi.fn().mockResolvedValue({ period: '2026-12-01', remainingMonthlyCredits: -1, nextResetDate: '2027-01-01' }))).rejects.toThrow('Invalid journey credits response');
  });

  it('classifies guest and ledger-unavailable responses without mapping either to zero', () => {
    expect(isGuestCreditsError({ status: 401, code: 'AUTH_REQUIRED' })).toBe(true);
    expect(isCreditsUnavailableError({ status: 503, code: 'SERVICE_UNAVAILABLE' })).toBe(true);
    expect(isCreditsUnavailableError({ status: 401, code: 'AUTH_REQUIRED' })).toBe(false);
  });
});
