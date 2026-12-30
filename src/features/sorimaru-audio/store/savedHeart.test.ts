// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useAuthSessionStore } from '@/features/auth/public/session';
import { defaultSavedResourcesRepository as api } from '@/features/saved-resources';
import * as engagement from '../api/odiiEngagementApi';
import { useSorimaruAudioStore } from './useSorimaruAudioStore';

const story = {
  storyId: 'story1', title: '함라 한옥마을', audioTitle: '함라 한옥마을', category: '한옥',
  region: { regionCode: '', name: '전북', level: '', parentRegionCode: null },
  coordinates: null, durationSeconds: 96, imageUrl: null, linkedPlaceId: null, contentTags: [], savedByMe: false,
};
const store = useSorimaruAudioStore.getState;
beforeEach(() => {
  sessionStorage.setItem('onmaru_session_hint', '1');
  useAuthSessionStore.setState({ user: { id: 'a', displayName: '온이' } });
});
afterEach(() => {
  useAuthSessionStore.getState().clear();
  sessionStorage.removeItem('onmaru_session_hint');
  vi.restoreAllMocks();
});

it('연속 클릭은 한 번 저장하고 해제 실패 시 기존 하트를 유지한다', async () => {
  const put = vi.spyOn(engagement, 'saveOdiiStory').mockResolvedValue();
  vi.spyOn(api, 'listOdiiStories').mockResolvedValue({
    items: [{ ...story, resourceId: story.storyId, resourceType: 'ODII_STORY', spotId: 's',
      placeId: null, savedByMe: true, savedAt: '2026-12-30T00:00:00Z' }],
    nextCursor: null, hasMore: false,
  });
  store().toggleSavedStory(story);
  store().toggleSavedStory(story);
  await vi.waitFor(() => expect(store().soundStatus).toBe('ready'));
  expect(put).toHaveBeenCalledTimes(1);
  vi.spyOn(engagement, 'unsaveOdiiStory').mockRejectedValueOnce(new Error());
  store().removeSavedStory(story.storyId);
  await Promise.resolve();
  expect(store().savedStories.map(s => s.storyId)).toEqual([story.storyId]);
});

it('이전 계정의 응답은 새 계정에 반영하지 않는다', async () => {
  vi.spyOn(engagement, 'saveOdiiStory').mockResolvedValue();
  store().toggleSavedStory(story);
  useAuthSessionStore.setState({ user: { id: 'b', displayName: '여행자' } });
  await Promise.resolve();
  expect(store().savedStories).toEqual([]);
});
