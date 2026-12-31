import { describe, expect, it } from 'vitest';
import { detailTags } from './detailTags';

const ko = (kind: string) => ({ stay: '숙소', cafe: '카페', spot: '명소' })[kind] ?? kind;
const en = () => 'Stay';

describe('detailTags', () => {
  it('drops content tags that repeat the hanok badge or the category', () => {
    expect(detailTags({ category: 'stay', hanok: true, label: ko, contentTags: ['한옥숙박', '한옥', '#한옥 스테이', '온돌', '온돌'] }))
      .toEqual(['숙소', '#온돌']);
    expect(detailTags({ category: 'stay', hanok: true, label: en, contentTags: ['Hanok stay', 'Ondol'] }))
      .toEqual(['Stay', '#Ondol']);
  });

  it('keeps tags that add something', () => {
    expect(detailTags({ category: 'cafe', hanok: false, label: ko, contentTags: ['한옥카페', '정원'] }))
      .toEqual(['카페', '#한옥카페', '#정원']);
  });

  it('shows no category for a hanok without a specific one', () => {
    expect(detailTags({ category: 'spot', hanok: true, label: ko })).toEqual([]);
    expect(detailTags({ category: 'spot', hanok: false, label: ko })).toEqual(['명소']);
  });
});
