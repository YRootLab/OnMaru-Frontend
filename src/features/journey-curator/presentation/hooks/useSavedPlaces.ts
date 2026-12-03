'use client';

import { useEffect, useState } from 'react';
import { hasAuthenticatedUser } from '@/features/auth/privateState';
import { useBookmarkStore, type BookmarkedPlace } from '@/features/map/hooks/useBookmarkStore';
import { defaultSavedResourcesRepository } from '@/features/saved-resources/api/savedResourcesApi';

export interface SavedPlaceCard {
  id: string;
  name: string;
  image?: string;
  addr?: string;
}

/** 서버 저장목록이 있으면 그걸, 없으면(비로그인·실패·빈 결과) 기기 북마크로 폴백한다. */
export function pickSavedPlaces(
  server: SavedPlaceCard[] | null,
  bookmarks: BookmarkedPlace[],
  limit: number,
): SavedPlaceCard[] {
  if (server && server.length > 0) return server.slice(0, limit);
  return bookmarks
    .slice(0, limit)
    .map((b) => ({ id: b.id, name: b.name, image: b.image, addr: b.addr }));
}

/**
 * 홈 "저장한 장소" 블록 데이터.
 * 로그인 사용자는 백엔드 저장 목록(GET /saved-resources?type=PLACE)을 우선 사용하고,
 * 비로그인/실패/빈 결과면 기기 localStorage 북마크로 폴백한다.
 */
export function useSavedPlaces(limit = 10): SavedPlaceCard[] {
  const bookmarks = useBookmarkStore((s) => s.bookmarks);
  const [server, setServer] = useState<SavedPlaceCard[] | null>(null);

  useEffect(() => {
    if (!hasAuthenticatedUser()) {
      setServer(null);
      return;
    }
    let active = true;
    defaultSavedResourcesRepository
      .listPlaces({ limit })
      .then((page) => {
        if (!active) return;
        setServer(
          page.items.map((p) => ({
            id: p.placeId,
            name: p.name,
            image: p.thumbnailUrl ?? undefined,
            addr: p.regionName ?? undefined,
          })),
        );
      })
      .catch(() => { if (active) setServer(null); });
    return () => { active = false; };
  }, [limit]);

  return pickSavedPlaces(server, bookmarks, limit);
}
