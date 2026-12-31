import { describe, expect, it } from 'vitest';
import ko from '../../messages/ko.json';
import en from '../../messages/en.json';
import ja from '../../messages/ja.json';
import zh from '../../messages/zh.json';

function flatten(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flatten(v as Record<string, unknown>, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

describe('i18n messages parity and locale hygiene (#762)', () => {
  const locales = {
    ko: flatten(ko as Record<string, unknown>),
    en: flatten(en as Record<string, unknown>),
    ja: flatten(ja as Record<string, unknown>),
    zh: flatten(zh as Record<string, unknown>),
  };

  it('has identical key sets across ko, en, ja, and zh', () => {
    const allKeys = new Set(Object.values(locales).flatMap((m) => Object.keys(m)));
    for (const [locale, map] of Object.entries(locales)) {
      const missing = [...allKeys].filter((k) => !(k in map));
      expect(missing, `Missing keys in ${locale}`).toEqual([]);
    }
  });

  it('includes nav.plannerFull and nav.stamps in all locales', () => {
    for (const [locale, map] of Object.entries(locales)) {
      expect(map['nav.plannerFull'], `${locale} nav.plannerFull`).toBeTruthy();
      expect(map['nav.stamps'], `${locale} nav.stamps`).toBeTruthy();
    }
  });

  it('contains no untranslated Hangul values in en, ja, or zh', () => {
    const hangul = /[\uAC00-\uD7A3\u1100-\u11FF\u3130-\u318F]/;
    for (const locale of ['en', 'ja', 'zh'] as const) {
      const bad = Object.entries(locales[locale])
        .filter(([, value]) => typeof value === 'string' && hangul.test(value))
        .map(([key, value]) => `${key}=${value}`);
      expect(bad, `Untranslated Hangul in ${locale}`).toEqual([]);
    }
  });

});
