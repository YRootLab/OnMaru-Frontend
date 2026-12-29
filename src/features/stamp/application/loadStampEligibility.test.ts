import { describe, expect, it, vi } from 'vitest';
import { loadStampEligibility } from './loadStampEligibility';

describe('stamp eligibility batching', () => {
  it('deduplicates, batches at 30, and preserves input order', async () => {
    const ids = Array.from({ length: 31 }, (_, index) => `p-place-${index}`);
    const getEligibility = vi.fn(async (batch: string[]) => ({
      items: batch.map((placeId) => ({
        placeId, eligible: placeId === 'p-place-30', regionCodes: [],
        reason: placeId === 'p-place-30' ? 'ELIGIBLE' as const : 'NOT_ELIGIBLE' as const,
      })),
    }));
    const result = await loadStampEligibility({ getEligibility } as never, [...ids, ids[0]]);
    expect(getEligibility.mock.calls.map(([batch]) => batch.length)).toEqual([30, 1]);
    expect(result.map((item) => item.placeId)).toEqual(ids);
    expect(result.at(-1)?.eligible).toBe(true);
  });
});
