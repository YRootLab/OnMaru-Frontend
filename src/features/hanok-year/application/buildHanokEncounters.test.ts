import { describe, expect, it } from 'vitest';
import { HANOK_ARCHIVE_FALLBACK } from '@/features/hanok-archive/data/hanokArchiveFallback';
import { buildHanokYear } from './buildHanokYear';
import { buildHanokEncounters } from './buildHanokEncounters';

describe('buildHanokEncounters', () => {
  it('ties both editorial visits to real snapshot places and distinct month scenes', () => {
    const report = buildHanokYear(HANOK_ARCHIVE_FALLBACK.villages, HANOK_ARCHIVE_FALLBACK.meta.generatedAt);
    const encounters = buildHanokEncounters(report);
    expect(encounters.map((item) => item.month)).toEqual([4, 7]);
    expect(encounters.every((item) => item.image && item.archiveHref.includes(encodeURIComponent(item.placeName)))).toBe(true);
    expect(encounters.map((item) => item.storyHref)).toEqual(['#month-4', '#month-7']);
  });
});
