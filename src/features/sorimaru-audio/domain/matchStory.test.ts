import { describe, expect, it } from 'vitest';
import type { SorimaruStorySummary } from './sorimaruStory';
import { matchSorimaruStory } from './matchStory';

const story = (title: string, audioTitle = title, lat = 37.58, lng = 126.98) =>
  ({ storyId: title + audioTitle, title, audioTitle, coordinates: { lat, lng } }) as SorimaruStorySummary;
const match = (name: string, ...stories: SorimaruStorySummary[]) =>
  matchSorimaruStory({ name, lat: 37.58, lng: 126.98 }, stories)?.audioTitle;

describe('matchSorimaruStory', () => {
  it('ignores a story with the same words in another region', () => {
    expect(match('아담', story('양양전통시장', '오색 꽃이 피는 아담한 사찰', 38.1, 128.6))).toBeUndefined();
    expect(match('모명재', story('모명재', '모명재', 37.68, 126.98))).toBeUndefined();
  });

  it('ignores nearby stories that only share part of a word or borrow the name', () => {
    expect(match('이숲', story('수목원', '호랑이숲'))).toBeUndefined();
    expect(match('경기전 연가', story('경기전'))).toBeUndefined();
    expect(match('남원예촌', story('남원, 광한루원'))).toBeUndefined();
  });

  it('matches the same place, including grouped and region-prefixed names', () => {
    expect(match('갑사', story('계룡산 갑사'))).toBe('계룡산 갑사');
    expect(match('광한루', story('남원, 광한루원 (나레이션)'))).toBe('남원, 광한루원 (나레이션)');
    expect(match('구례 운조루', story('운조루'))).toBe('운조루');
  });

  it('allows an exact name a few kilometres away because grouped stories share one location', () => {
    expect(match('모명재', story('이득심 송덕비', '모명재', 37.61, 126.98))).toBe('모명재');
    expect(match('모명재', story('모명재 둘레길', '모명재 둘레길', 37.61, 126.98))).toBeUndefined();
  });

  it('prefers the story about the place itself over others in the same group', () => {
    const group = '경복궁 교태전 아미산';
    expect(match('경복궁', story(group, '홀로 남은 십자각'), story(group, '경복궁의 정문'), story(group, '경복궁'))).toBe('경복궁');
  });

  it('needs both locations', () => {
    expect(matchSorimaruStory({ name: '경복궁' }, [story('경복궁')])).toBeNull();
    expect(match('경복궁', { ...story('경복궁'), coordinates: null })).toBeUndefined();
  });
});
