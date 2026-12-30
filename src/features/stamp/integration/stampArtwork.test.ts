import { describe, expect, it } from 'vitest';
import fixtures from '../infrastructure/__fixtures__/stampContract.json';
import {
  getStampArtwork,
  getStampRewardArtwork,
  compactStampName,
  getStampDisplayOrder,
  REWARD_CODES,
  STAMP_ASSET_MANIFEST,
  STAMP_CODES,
  STAMP_DISPLAY_ORDER,
} from '../presentation/stampArtwork';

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

  it('selects the canonical color SVG or its derived gray SVG by collection state for all 12 codes', () => {
    for (const code of STAMP_CODES) {
      expect(getStampArtwork(code, true)).toBe(`/images/stamps/${code}.svg`);
      expect(getStampArtwork(code, false)).toBe(`/images/stamps/gray/${code}.svg`);
    }
    expect(getStampArtwork('stamp_future', false)).toBeNull();
    expect(getStampArtwork('stamp_future', true)).toBeNull();
    expect(REWARD_CODES.map(getStampRewardArtwork)).toEqual([
      '/images/stamps/smile-oni.png',
      '/images/stamps/night-hanok-hero.png',
      '/images/stamps/travel-postcard.png',
    ]);
  });

  it('keeps the Figma collection order and short stamp labels', () => {
    expect(STAMP_DISPLAY_ORDER).toEqual([
      'stamp_bukchon',
      'stamp_eunpyeong',
      'stamp_jeonju',
      'stamp_night_hanok',
      'stamp_hwaseong',
      'stamp_gangneung',
      'stamp_oeam',
      'stamp_unjoru',
      'stamp_andong',
      'stamp_yangdong',
      'stamp_jeju_seongup',
      'stamp_national_master',
    ]);
    expect(compactStampName('stamp_night_hanok', 'fallback')).toBe('달빛 야행인');
    expect(getStampDisplayOrder('stamp_bukchon')).toBe(0);
    expect(getStampDisplayOrder('stamp_future')).toBe(Number.MAX_SAFE_INTEGER);
  });
});
