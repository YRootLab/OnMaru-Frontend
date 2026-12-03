import { describe, expect, it } from 'vitest';
import { pickSavedPlaces } from './useSavedPlaces';
import type { BookmarkedPlace } from '@/features/map/hooks/useBookmarkStore';

const bookmark = (id: string): BookmarkedPlace => ({ id, name: `북마크 ${id}`, savedAt: 0 });

describe('pickSavedPlaces', () => {
  it('prefers the server list when it has items', () => {
    const server = [{ id: 's1', name: '서버 장소' }];
    const result = pickSavedPlaces(server, [bookmark('b1')], 10);
    expect(result).toEqual(server);
  });

  it('falls back to device bookmarks when the server list is null (unauthenticated/failed)', () => {
    const result = pickSavedPlaces(null, [bookmark('b1'), bookmark('b2')], 10);
    expect(result.map((p) => p.id)).toEqual(['b1', 'b2']);
  });

  it('falls back to bookmarks when the server list is empty', () => {
    const result = pickSavedPlaces([], [bookmark('b1')], 10);
    expect(result.map((p) => p.id)).toEqual(['b1']);
  });

  it('caps the result at the limit', () => {
    const many = Array.from({ length: 20 }, (_, i) => bookmark(`b${i}`));
    expect(pickSavedPlaces(null, many, 5)).toHaveLength(5);
  });
});
