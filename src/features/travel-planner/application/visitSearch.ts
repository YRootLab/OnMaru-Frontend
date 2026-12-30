import type { Place } from '@/features/planner/application/planner';
import type { Position } from './map';

export type Category = 'ALL' | 'HANOK' | 'FOOD' | 'CAFE' | 'STAY';
export type Source = { category: string; provider: string; dataAsOf: string };
export type Nearby = Place &
  Source &
  Position & { regionCode: string; distanceM: number | null; industryLabel?: string; districtName?: string };
export type Cell = Position & { id: string; count: number };
export type External = { name: string; address: string; category: string; placeUrl: string };
export type Query = {
  category: Category;
  query: string;
  page: number;
  scope?: ({ type: 'NEARBY'; radiusM: 500 | 1000 } & Position) | { type: 'REGION'; regionCode: string };
};
export type Results = { items: Nearby[]; hasMore: boolean; coverage: string };
export interface Discovery {
  catalog(body: Query, signal: AbortSignal): Promise<Results>;
  coverage(regionCode: string, signal: AbortSignal): Promise<Source[]>;
  overview(level: 3 | 4, signal: AbortSignal): Promise<Cell[]>;
  external(
    query: string,
    page: number,
    signal: AbortSignal,
  ): Promise<{ items: External[]; hasMore: boolean }>;
}

export async function around(api: Discovery, query: Query, signal: AbortSignal) {
  const result = await api.catalog(query, signal);
  // Later pages widen too: page 1 may already have come from the 1 km search.
  if (
    result.items.length ||
    query.scope?.type !== 'NEARBY' ||
    query.scope.radiusM !== 500
  )
    return result;
  return api.catalog({ ...query, scope: { ...query.scope, radiusM: 1000 } }, signal);
}
export async function grouped(api: Discovery, point: Position, signal: AbortSignal) {
  const categories = ['FOOD', 'CAFE', 'STAY'] as const;
  const results = await Promise.all(
    categories.map((category) =>
      api.catalog(
        {
          category,
          page: 1,
          query: '',
          scope: { type: 'NEARBY', lat: point.lat, lng: point.lng, radiusM: 500 },
        },
        signal,
      ),
    ),
  );
  return results.flatMap((result) => result.items.slice(0, 1));
}
