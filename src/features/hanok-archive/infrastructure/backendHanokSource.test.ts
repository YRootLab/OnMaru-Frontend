import { describe, expect, it } from 'vitest';
import { containsHangul } from '@/shared/utils/romanizeKorean';
import { toVillage, type BackendHanokItem } from './backendHanokSource';

describe('toVillage locale fallback', () => {
  const koreanFallbackItem: BackendHanokItem = {
    placeId: 'p-tourapi-12345',
    name: '충주 최응성 고가',
    category: 'HANOK',
    regionName: '충청북도 충주시',
    thumbnailUrl: 'https://example.com/hanok.jpg',
    summary: '',
    tags: [],
    addr: '충청북도 충주시 살미면 세성리 123',
  };

  it('applies romanization fallback on zh when backend returns Korean place name and address', () => {
    const village = toVillage(koreanFallbackItem, 'zh');
    expect(containsHangul(village.name)).toBe(false);
    expect(containsHangul(village.addr)).toBe(false);
    expect(village.rawTitle).toBe('충주 최응성 고가');
    expect(village.region).toBe('충북');
  });

  it('keeps already-translated zh place names untouched', () => {
    const translatedItem: BackendHanokItem = {
      ...koreanFallbackItem,
      name: '全州韩屋村',
      addr: '全罗北道全州市完山区麒麟大路99',
    };
    const village = toVillage(translatedItem, 'zh');
    expect(village.name).toBe('全州韩屋村');
    expect(village.addr).toBe('全罗北道全州市完山区麒麟大路99');
  });

  it('keeps Korean place names and addresses untouched on ko', () => {
    const village = toVillage(koreanFallbackItem, 'ko');
    expect(village.name).toBe('충주 최응성 고가');
    expect(village.addr).toBe('충청북도 충주시 살미면 세성리 123');
  });
});
