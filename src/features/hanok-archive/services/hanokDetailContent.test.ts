import { expect, it } from 'vitest';
import { cleanTourApiHtml, extractHomepageUrl, galleryImages } from './hanokDetailContent';

it('keeps line breaks and decodes entities once, after stripping markup', () => {
  expect(cleanTourApiHtml(' <p>가&nbsp;&amp; 나<BR />&lt;소개&gt;</p> ')).toBe('가 & 나\n<소개>');
  expect(cleanTourApiHtml('&amp;lt;')).toBe('&lt;');
  expect(cleanTourApiHtml(null)).toBe('');
});

it('uses a hostname, translated fallback or empty link according to the source', () => {
  expect(extractHomepageUrl('<a href="https://www.example.org/book">예약</a>', '예약처'))
    .toEqual({ url: 'https://www.example.org/book', label: 'example.org' });
  expect(extractHomepageUrl('<a href="/예약">예약</a>', '예약처')).toEqual({ url: '/예약', label: '예약처' });
  expect(extractHomepageUrl(null, '홈')).toEqual({ url: null, label: '' });
});

it('keeps the cover first, drops invalid values and preserves unique photo order', () => {
  expect(galleryImages(' a ', ['b', null, 'a', ' ', 3, 'c', ' b '])).toEqual(['a', 'b', 'c']);
  expect(galleryImages(null)).toEqual([]);
  expect(galleryImages('a', null)).toEqual(['a']);
});
