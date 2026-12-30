import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { useAuthSessionStore } from '@/features/auth/store/useAuthSessionStore';
import { defaultSavedResourcesRepository as api } from '@/features/saved-resources/api/savedResourcesApi';
import { useBookmarkStore } from './useBookmarkStore';

vi.mock('@/features/auth/privateState', () => ({
  hasAuthenticatedUser: () => true,
  showLoginRequiredToast: vi.fn(),
}));

const place = { id: 'p1', name: '경복궁' };
const saved = { resourceType: 'PLACE', resourceId: place.id, savedByMe: true, savedAt: '2026-12-30T00:00:00Z' } as const;
const store = useBookmarkStore.getState;
beforeEach(() => {
  useAuthSessionStore.setState({ user: { id: 'member', displayName: '온이' } });
  vi.spyOn(api, 'listPlaces').mockResolvedValue({
    items: [{ ...saved, placeId: place.id, name: place.name, category: 'spot', regionName: null, thumbnailUrl: null }],
    hasMore: false, nextCursor: null,
  });
});
afterEach(() => {
  useAuthSessionStore.getState().clear();
  vi.restoreAllMocks();
});

it('저장 중 중복 요청을 막고 삭제 실패 시 저장 표시를 유지한다', async () => {
  const put = vi.spyOn(api, 'savePlace').mockResolvedValue(saved);
  await Promise.all([store().toggleBookmark(place), store().toggleBookmark(place)]);
  expect(put).toHaveBeenCalledTimes(1);
  vi.spyOn(api, 'unsavePlace').mockRejectedValueOnce(new Error());
  await store().removeBookmark(place.id);
  expect(store().isBookmarked(place.id)).toBe(true);
});

it('계정 전환 직전에 요청한 저장 응답은 새 프로필에 반영하지 않는다', async () => {
  vi.spyOn(api, 'savePlace').mockResolvedValue(saved);
  const pending = store().toggleBookmark(place);
  useAuthSessionStore.setState({ user: { id: 'next', displayName: '다음' } });
  await pending;
  expect(store().bookmarks).toEqual([]);
});
