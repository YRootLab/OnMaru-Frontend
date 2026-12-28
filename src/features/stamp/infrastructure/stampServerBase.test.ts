import { describe, expect, it } from 'vitest';
import { normalizeStampApiBase, selectStampServerApiBase } from './stampServerBase';

describe('stamp server API composition', () => {
  it('normalizes /api/v1 exactly once', () => {
    expect(normalizeStampApiBase('https://api.onmaru.site/api/v1/')).toBe('https://api.onmaru.site');
    expect(normalizeStampApiBase('https://api.onmaru.site')).toBe('https://api.onmaru.site');
  });

  it('selects the absolute internal base instead of a browser-relative proxy', () => {
    expect(selectStampServerApiBase({
      internal: 'https://api.onmaru.site',
      public: '/api/proxy',
    })).toBe('https://api.onmaru.site');
    expect(() => selectStampServerApiBase({ public: '/api/proxy' })).toThrow();
  });
});
