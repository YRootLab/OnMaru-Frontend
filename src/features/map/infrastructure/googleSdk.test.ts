// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { mapLanguage, loadGoogleMaps } from './googleSdk';

it('keeps Kakao for Korean, unrecognized locales and absent keys', () => {
  expect(mapLanguage('ko', 'test')).toBeNull();
  expect(mapLanguage('de', 'test')).toBeNull();
  expect(mapLanguage('en', ' ')).toBeNull();
  expect(mapLanguage('ja')).toBeNull();
});

it.each([['zh', 'zh-CN'], ['ja', 'ja'], ['en', 'en']])('maps %s to the SDK language', (locale, lang) => {
  expect(mapLanguage(locale, 'test')).toBe(lang);
});

it('deduplicates loads and rejects a network failure', async () => {
  const load = loadGoogleMaps('test', 'zh-CN');
  expect(loadGoogleMaps('test', 'zh-CN')).toBe(load);
  const tag = document.querySelector<HTMLScriptElement>('script[src^="https://maps.googleapis.com/"]')!;
  expect(new URL(tag.src).searchParams.get('language')).toBe('zh-CN');
  tag.dispatchEvent(new Event('error'));
  await expect(load).rejects.toThrow('Maps load failed');
  tag.remove();
});
