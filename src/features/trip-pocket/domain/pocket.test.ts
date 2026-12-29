import { expect, it } from 'vitest';
import { guideHtml, readItems, shareText } from './pocket';
it('escapes guest guide titles and retains the selected order', () => {
  const html = guideHtml([{name:'Market & Tea'}, {name:'Song', story:'x&y'}], 'en', '<script>alert(1)</script>');
  expect(html).not.toContain('<script>');
  expect(html.indexOf('Market &amp; Tea')).toBeLessThan(html.indexOf('Song'));
  expect(html).toContain('/en/sorimaru?stid=x%26y');
});
it('recovers from bad browser storage and links to the address', () => {
  expect(readItems('invalid')).toEqual([]);
  expect(shareText([{name:'A',address:'Street 1'}], 'en')).toContain('search/Street%201');
});
