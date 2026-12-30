'use client';

import { create } from 'zustand';
import { useEffect } from 'react';
import { toast } from 'sonner';
import {
  useAuthSessionStore,
  hasAuthenticatedUser,
  showLoginRequiredToast,
} from '@/features/auth/public/session';
import { defaultSavedResourcesRepository as api } from '@/features/saved-resources';

export interface BookmarkedPlace {
  id: string;
  name: string;
  category?: string;
  addr?: string;
  image?: string;
  lat?: number;
  lng?: number;
  savedAt: number;
}

type Place = Omit<BookmarkedPlace, 'savedAt'>;

interface BookmarkState {
  placeStatus: 'idle' | 'loading' | 'ready' | 'error';
  retryPlaces: () => Promise<void>;
  bookmarks: BookmarkedPlace[];
  toggleBookmark: (place: Place) => Promise<void>;
  isBookmarked: (id: string) => boolean;
  removeBookmark: (id: string) => Promise<void>;
  clearAllBookmarks: () => void;
}

let generation = 0;
let request = 0;
const busy = new Set<string>();
const owner = () => useAuthSessionStore.getState().user?.id;

export const useBookmarkStore = create<BookmarkState>((set, get) => ({
  bookmarks: [],
  placeStatus: 'idle',
  retryPlaces: refresh,
  toggleBookmark: (place) => update(place.id, get().isBookmarked(place.id) ? undefined : place),
  isBookmarked: (id) => get().bookmarks.some((b) => b.id === id),
  removeBookmark: (id) => update(id),
  clearAllBookmarks: () => {
    generation++;
    busy.clear();
    set({ bookmarks: [], placeStatus: 'idle' });
  },
}));

useAuthSessionStore.subscribe((next, prev) => {
  if (next.user?.id !== prev.user?.id) useBookmarkStore.getState().clearAllBookmarks();
});

async function refresh() {
  if (!owner()) return;
  useBookmarkStore.setState({ placeStatus: 'loading' });
  const token = ++request;
  const session = generation;
  const bookmarks: BookmarkedPlace[] = [];
  let cursor: string | undefined;
  try {
    do {
      const page = await api.listPlaces({ limit: 50, cursor });
      if (token !== request || session !== generation) return;
      for (const item of page.items) {
        bookmarks.push({
          id: item.placeId, name: item.name, category: item.category ?? undefined,
          image: item.thumbnailUrl ?? undefined, addr: item.regionName ?? undefined,
          savedAt: Date.parse(item.savedAt),
        });
      }
      cursor = page.hasMore ? page.nextCursor ?? undefined : undefined;
    } while (cursor);
    useBookmarkStore.setState({ bookmarks, placeStatus: 'ready' });
  } catch {
    if (token === request && session === generation) useBookmarkStore.setState({ placeStatus: 'error' });
  }
}

async function update(id: string, place?: Place) {
  if (!owner() || !hasAuthenticatedUser()) return showLoginRequiredToast();
  if (busy.has(id)) return;
  busy.add(id);
  const session = generation;
  try {
    const result = place ? await api.savePlace(id) : await api.unsavePlace(id);
    if (session !== generation) return;
    useBookmarkStore.setState(({ bookmarks }) => {
      const rest = bookmarks.filter((b) => b.id !== id);
      return { bookmarks: place && result ? [{ ...place, savedAt: Date.parse(result.savedAt) }, ...rest] : rest };
    });
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('onmaru:saved-place-changed'));
    void refresh();
  } catch {
    if (session === generation) toast.error('저장 상태를 변경하지 못했어요. 다시 시도해 주세요.');
  } finally {
    if (session === generation) busy.delete(id);
  }
}

export function useBookmarkSync() {
  const id = useAuthSessionStore((s) => s.user?.id);
  useEffect(() => { if (id) void refresh(); }, [id]);
}
