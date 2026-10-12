import { describe, expect, it } from 'vitest';
import { HANOK_ARCHIVE_FALLBACK } from '@/features/hanok-archive/data/hanokArchiveFallback';
import { buildHanokYear } from './buildHanokYear';
import { WINTER_PHOTOS } from '../domain/editorialContent';

describe('buildHanokYear', () => {
  it('connects each month to a distinct photographed place and labels snapshot totals', () => {
    const { villages, meta } = HANOK_ARCHIVE_FALLBACK;
    const report = buildHanokYear(villages, meta.generatedAt);

    expect(report.chapters.map((chapter) => chapter.month)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    expect(new Set(report.chapters.map((chapter) => chapter.place.id)).size).toBe(12);
    expect(report.chapters.every((chapter) => Boolean(chapter.place.image))).toBe(true);
    expect(report.total).toBe(villages.length);
    expect(report.regions.reduce((sum, region) => sum + region.count, 0)).toBe(villages.length);
  });

  it('groups December, January, and February with attributed snow photographs', () => {
    const report = buildHanokYear(HANOK_ARCHIVE_FALLBACK.villages, HANOK_ARCHIVE_FALLBACK.meta.generatedAt);
    expect(report.chapters.filter((chapter) => chapter.season === 'winter').map((chapter) => chapter.month)).toEqual([1, 2, 12]);
    expect(Object.keys(WINTER_PHOTOS).map(Number).sort((a, b) => a - b)).toEqual([1, 2, 12]);
    expect(Object.values(WINTER_PHOTOS).every((photo) => photo.source.includes('commons.wikimedia.org/wiki/File:') && photo.credit.includes('CC BY-SA'))).toBe(true);
  });
});
