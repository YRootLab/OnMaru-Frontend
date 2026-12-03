'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface RecentPlace {
  id: string;
  name: string;
  image?: string;
  addr?: string;
  viewedAt: number;
}

interface RecentPlacesState {
  recent: RecentPlace[];
  record: (place: Omit<RecentPlace, 'viewedAt'>) => void;
  clear: () => void;
}

const MAX_RECENT = 12;

export const useRecentPlacesStore = create<RecentPlacesState>()(
  persist(
    (set, get) => ({
      recent: [],
      record: (place) => {
        if (!place.id) return;
        const rest = get().recent.filter((p) => p.id !== place.id);
        set({ recent: [{ ...place, viewedAt: Date.now() }, ...rest].slice(0, MAX_RECENT) });
      },
      clear: () => set({ recent: [] }),
    }),
    {
      name: 'onmaru-recent-places',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined'
          ? localStorage
          : { getItem: () => null, setItem: () => {}, removeItem: () => {} },
      ),
    },
  ),
);
