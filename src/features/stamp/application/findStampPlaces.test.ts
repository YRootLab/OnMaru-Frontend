import { describe, expect, it, vi } from 'vitest';
import { findStampPlaces, stampAreas } from './findStampPlaces';

describe('stamp area lookup', () => {
  it('requires both server eligibility and a matching seal, preserving map order', async () => {
    const search = vi.fn(async () => ['a', 'b', 'c', 'd', 'e'].map(placeId => ({ placeId, name: placeId })));
    const signal = new AbortController().signal;
    const places = await findStampPlaces('stamp_jeonju', search, {
      getEligibility: async () => ({ items: [
        { placeId: 'b', eligible: false, regionCodes: ['stamp_jeonju'], reason: 'NOT_ELIGIBLE' },
        { placeId: 'c', eligible: true, regionCodes: ['stamp_unjoru'], reason: 'ELIGIBLE' },
        { placeId: 'd', eligible: true, regionCodes: ['stamp_jeonju'], reason: 'ELIGIBLE' },
        { placeId: 'a', eligible: true, regionCodes: ['stamp_jeonju'], reason: 'ELIGIBLE' },
      ] }),
    }, signal);
    expect(search).toHaveBeenCalledWith(stampAreas.stamp_jeonju[1], signal);
    expect(places.map(p => p.placeId)).toEqual(['a', 'd']);
  });

  it('does not make a nationwide query for a special seal', async () => {
    const search = vi.fn();
    expect(await findStampPlaces('stamp_national_master', search, { getEligibility: vi.fn() }, new AbortController().signal)).toEqual([]);
    expect(search).not.toHaveBeenCalled();
  });
});
