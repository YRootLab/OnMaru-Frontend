import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiRequest } from '@/shared/api';
import { homeRepository } from '../api/homeApi';
import { loadHanokSounds, selectHanokSounds, soundEpisodeTitle } from './hanokSounds';

vi.mock('@/shared/api', () => ({ apiRequest: vi.fn() }));
afterEach(() => { vi.restoreAllMocks(); vi.clearAllMocks(); });

describe('홈 한옥 해설', () => {
  it('번역된 묶음 제목보다 실제 해설 제목을 표시한다', () => {
    expect(soundEpisodeTitle({storyId:'1',title:'Songjeong Village',audioTitle:'Hamra Hanok Village'})).toBe('Hamra Hanok Village');
  });
  it('영어로 번역된 한옥 해설도 유지한다', () => {
    const item = { storyId: 'en1', title: 'Hamra Hanok Village' };
    expect(selectHanokSounds([item])).toEqual([item]);
  });
  it('장소명보다 해설 제목을 우선하고 중복과 무관한 해설을 제외한다', () => {
    const items = ['두동교회', '함라 한옥마을', '함라 한옥마을', '서천 고택'].map((audioTitle,i) =>
      ({storyId:String(i), title:'한옥 거리', audioTitle}));
    expect(selectHanokSounds(items)).toEqual([items[1], items[3]]);
  });
  it('주간 점수가 있는 해설의 서버 순위를 유지한다', async () => {
    const items = ['가회동 한옥','함라 한옥마을','서천 고택'].map((title,i) =>
      ({storyId:String(i),title,score:2-i}));
    const list = vi.spyOn(homeRepository,'listPopularSounds').mockResolvedValue({items});
    expect((await loadHanokSounds()).items).toEqual(items.slice(0,2));
    expect(list).toHaveBeenCalledWith({category:'HANOK_HERITAGE',limit:20,window:'week'});
    expect(apiRequest).not.toHaveBeenCalled();
  });
  it('테마 미지원 서버에서 한옥 검색 결과를 추천으로만 사용한다', async () => {
    vi.spyOn(homeRepository,'listPopularSounds').mockResolvedValue({items:[]});
    vi.mocked(apiRequest).mockResolvedValue({items:[{storyId:'a',title:'북촌 한옥마을'}]});
    const {items} = await loadHanokSounds();
    expect(items[0].storyId).toBe('a');
    expect(items[0].score).toBeUndefined();
  });
});

it('선택 언어 제목을 우선하고 한국어 원본과 검색 필터는 보존한다', () => {
  const sound = {storyId:'1', title:'公州韩屋村', audioTitle:'열린관광지 - 공주 한옥마을'};
  expect(soundEpisodeTitle(sound,'zh')).toBe('公州韩屋村');
  expect(soundEpisodeTitle(sound)).toBe(sound.audioTitle);
  expect(selectHanokSounds([sound])).toEqual([sound]);
  expect(soundEpisodeTitle({...sound,title:sound.audioTitle},'zh')).not.toMatch(/[가-힣]/);
});
