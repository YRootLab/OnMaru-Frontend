import { describe, expect, it } from 'vitest';
import fixtures from '../infrastructure/__fixtures__/stampContract.json';
import {
  getStampArtwork,
  getStampRewardArtwork,
  REWARD_CODES,
  STAMP_ASSET_MANIFEST,
  STAMP_CODES,
} from './stampArtwork';

describe('stamp asset manifest', () => {
  it('covers exactly the delivered 12 stamp codes and three separate reward codes', () => {
    expect(new Set(STAMP_CODES)).toEqual(new Set(fixtures.catalog.stamps.map((stamp) => stamp.code)));
    expect(new Set(STAMP_CODES)).toEqual(new Set(fixtures.book.stamps.map((stamp) => stamp.code)));
    expect(REWARD_CODES).toEqual(['smile_profile', 'hanok_cover', 'travel_postcard']);
    expect(Object.keys(STAMP_ASSET_MANIFEST)).toHaveLength(15);
    expect(new Set(Object.keys(STAMP_ASSET_MANIFEST))).toEqual(
      new Set([...STAMP_CODES, ...REWARD_CODES]),
    );
  });

  it('uses one normal-color source per server code and no gray source mapping', () => {
    for (const code of STAMP_CODES) {
      expect(getStampArtwork(code)).toBe(`/images/stamps/${code}.svg`);
    }
    expect(JSON.stringify(STAMP_ASSET_MANIFEST)).not.toContain('gray');
    expect(getStampArtwork('stamp_future')).toBeNull();
    for (const code of REWARD_CODES) expect(getStampRewardArtwork(code)).toBeNull();
  });
});
