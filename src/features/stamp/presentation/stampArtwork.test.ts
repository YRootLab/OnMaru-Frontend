import { describe, expect, it } from 'vitest';
import { STAMP_DEFINITIONS } from '../data/stampDefs';
import {
  getStampArtwork,
  getStampDisplayName,
  getStampDisplayOrder,
  STAMP_ARTWORK_BY_ID,
  STAMP_DISPLAY_ORDER,
} from './stampArtwork';

describe('stamp artwork', () => {
  it('maps all twelve catalog fallback stamps to color and gray artwork', () => {
    expect(Object.keys(STAMP_ARTWORK_BY_ID)).toHaveLength(12);

    for (const stamp of STAMP_DEFINITIONS) {
      expect(getStampArtwork(stamp.id)).toEqual({
        colorSrc: `/images/stamps/${stamp.id}-color.webp`,
        graySrc: `/images/stamps/${stamp.id}-gray.webp`,
      });
    }
  });

  it('returns null for a future stamp without bundled artwork', () => {
    expect(getStampArtwork('stamp_future')).toBeNull();
  });

  it('uses the Figma grid order and concise labels', () => {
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
    expect(getStampDisplayName('stamp_night_hanok', 'fallback')).toBe('달빛 야행인');
    expect(getStampDisplayOrder('stamp_bukchon')).toBe(0);
    expect(getStampDisplayOrder('stamp_future')).toBe(Number.MAX_SAFE_INTEGER);
  });
});
