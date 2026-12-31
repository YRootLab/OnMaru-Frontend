import { describe, expect, it } from 'vitest';
import {
  containsHangul,
  localizeKoreanAddress,
  localizeKoreanPlaceName,
  localizeRegionLabel,
  romanizeKorean,
} from './romanizeKorean';

describe('romanizeKorean and place localization fallback', () => {
  it('romanizes Korean place names when locale is non-ko and preserves ko', () => {
    expect(localizeKoreanPlaceName('충주 최응성 고가', 'ko')).toBe('충주 최응성 고가');
    const zhName = localizeKoreanPlaceName('충주 최응성 고가', 'zh');
    expect(containsHangul(zhName)).toBe(false);
    expect(zhName).toBe('Chungju Choeeungseong Goga');
  });

  it('preserves already-translated non-Hangul names untouched', () => {
    expect(localizeKoreanPlaceName('全州韩屋村', 'zh')).toBe('全州韩屋村');
    expect(localizeKoreanPlaceName('慶州良洞村', 'ja')).toBe('慶州良洞村');
    expect(localizeKoreanPlaceName('Bukchon Hanok Village', 'en')).toBe('Bukchon Hanok Village');
  });

  it('romanizes Korean addresses with standard administrative suffixes', () => {
    const addr = '경상북도 경주시 강동면 양동마을안길 75-6';
    expect(localizeKoreanAddress(addr, 'ko')).toBe(addr);
    const enAddr = localizeKoreanAddress(addr, 'en');
    expect(containsHangul(enAddr)).toBe(false);
    expect(enAddr).toContain('Gyeongsangbuk-do');
    expect(enAddr).toContain('Gyeongju-si');
    expect(enAddr).toContain('Gangdong-myeon');
    expect(enAddr).toContain('75-6');
  });

  it('localizes region labels for ko, en, ja, zh', () => {
    expect(localizeRegionLabel('경북', 'ko')).toBe('경북');
    expect(localizeRegionLabel('경북', 'en')).toBe('Gyeongbuk');
    expect(localizeRegionLabel('경북', 'ja')).toBe('慶北');
    expect(localizeRegionLabel('경북', 'zh')).toBe('庆北');
    expect(localizeRegionLabel('전남광주통합특별시', 'en')).toBe('Jeonnam');
  });

  it('handles double-l assimilation in romanizeKorean', () => {
    expect(romanizeKorean('신라')).toBe('Sinra');
    expect(romanizeKorean('설악')).toBe('Seolak');
    expect(romanizeKorean('달력')).toBe('Dallyeok');
  });
});
