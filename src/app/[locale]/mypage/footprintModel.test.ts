import { expect, it } from 'vitest';
import type { StampBookResponse } from '@/features/stamp/public/activity';
import { footprintRegions, footprintTone } from './footprintModel';
it('지역 인장만 집계하고 수원은 지도와 같은 수도권으로 묶으며 획득 개수로 농도를 결정한다', () => {
  const stamps = ['stamp_bukchon', 'stamp_eunpyeong', 'stamp_hwaseong', 'stamp_night_hanok', 'stamp_jeonju'].map((code, i) => ({
    code, collected: i !== 4, triggerPlaceId: 'place', collectedAt: '2026-12-31T00:00:00Z',
  }));
  const { counts } = footprintRegions({ stamps } as StampBookResponse);
  expect([...counts.entries()]).toEqual([['seoul', 3]]);
  expect(footprintTone(0)).not.toBe(footprintTone(1));
  expect(footprintTone(1)).not.toBe(footprintTone(2));
  expect(footprintTone(3)).toBe(footprintTone(30));
});
