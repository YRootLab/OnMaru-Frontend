import { describe, expect, it } from 'vitest';
import { resolveRegionKey } from './discoveryPresentation';

describe('region fallback', () => {
  it('maps 전국/기타 and 전국 region names to localized keys', () => {
    expect(resolveRegionKey({ code: '', nameKo: '전국/기타' })).toBe('other');
    expect(resolveRegionKey({ code: '', nameKo: '기타' })).toBe('other');
    expect(resolveRegionKey({ code: '', nameKo: '전국' })).toBe('all');
  });
});
