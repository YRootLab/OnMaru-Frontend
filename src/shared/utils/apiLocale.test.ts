// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { currentApiLocale, currentContentLanguage, localizedApiUrl } from './apiLocale';
afterEach(() => window.history.replaceState(null, '', '/'));
it('uses the route locale for request headers, content language and SSE query', () => {
  window.history.replaceState(null, '', '/en/journey');
  expect(currentApiLocale()).toBe('en');
  expect(currentContentLanguage()).toBe('en-US');
  expect(localizedApiUrl('/api/v1/events?after=2')).toBe('/api/v1/events?after=2&locale=en');
});
it('keeps Korean as the default for administrative and unlocalized pages', () => {
  expect(currentApiLocale()).toBe('ko');
});

