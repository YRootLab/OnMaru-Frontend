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

// localStorage 접근이 막힌 환경(프라이빗 모드·쿼터 초과)에서 setItem 예외가
// 호출자(= record)로 전파되지 않도록 감싼다. 메모리 상태는 그대로 유지된다.
const safeLocalStorage = {
  getItem: (key: string) => {
    try { return localStorage.getItem(key); } catch { return null; }
  },
  setItem: (key: string, value: string) => {
    try { localStorage.setItem(key, value); } catch { /* 무시 */ }
  },
  removeItem: (key: string) => {
    try { localStorage.removeItem(key); } catch { /* 무시 */ }
  },
};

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
          ? safeLocalStorage
          : { getItem: () => null, setItem: () => {}, removeItem: () => {} },
      ),
    },
  ),
);
