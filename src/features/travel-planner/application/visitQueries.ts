import { validPosition, type Position } from './map';
import { around, grouped, type Category, type Discovery } from './visitSearch';

type Anchor = Position & { name: string; regionCode?: string };
export type Area = { name: string; regionCode?: string; lat?: number; lng?: number };

export function visitQueries(discovery: Discovery) {
  async function resolveCenter(area: Area, signal: AbortSignal): Promise<Anchor | undefined> {
    if (validPosition(area)) return area;
    if (!area.name) return undefined;
    const matches = await discovery.catalog({ category: 'ALL', query: area.name, page: 1 }, signal);
    const exact = matches.items.find((p) => p.name.replaceAll(' ', '') === area.name.replaceAll(' ', ''));
    return exact ?? (validPosition(area) ? area : undefined);
  }

  return {
    nearbyHanoks: (current: Position) => (signal: AbortSignal) =>
      around(
        discovery,
        {
          category: 'HANOK',
          query: '',
          page: 1,
          scope: { type: 'NEARBY', lat: current.lat, lng: current.lng, radiusM: 500 },
        },
        signal,
      ),
    regions: (query: string) => (signal: AbortSignal) =>
      discovery.catalog({ category: 'ALL', query, page: 1 }, signal),
    overview: (focused: boolean) => (signal: AbortSignal) =>
      discovery.overview(focused ? 4 : 3, signal),
    external: (query: string, index: number) => (signal: AbortSignal) =>
      discovery.external(query.trim(), index, signal),
    expand: (center: Position, category: Category) => (signal: AbortSignal) =>
      discovery.catalog(
        {
          category,
          page: 1,
          query: '',
          scope: { type: 'NEARBY', radiusM: 1000, lat: center.lat, lng: center.lng },
        },
        signal,
      ),
    landmark: (landmark: string) => async (signal: AbortSignal) => {
      const result = await discovery.catalog({ query: landmark, category: 'HANOK', page: 1 }, signal);
      const center = result.items.find(
        (p) => p.name.replaceAll(' ', '') === landmark.replaceAll(' ', ''),
      );
      return center ? { center, items: await grouped(discovery, center, signal) } : null;
    },
    coverage: (area: Area) => async (signal: AbortSignal) => {
      const point = await resolveCenter(area, signal);
      if (!point) return [];
      const regionCode =
        point.regionCode ??
        (
          await discovery.catalog(
            {
              category: 'ALL',
              query: '',
              page: 1,
              scope: { type: 'NEARBY', lat: point.lat, lng: point.lng, radiusM: 500 },
            },
            signal,
          )
        ).items[0]?.regionCode;
      return regionCode ? discovery.coverage(regionCode, signal) : [];
    },
    nearby: (area: Area, query: string, category: Category, index: number, region: boolean) =>
      async (signal: AbortSignal) => {
        const point = await resolveCenter(area, signal);
        if (!point) return null;
        const scope =
          region && point.regionCode
            ? { type: 'REGION' as const, regionCode: point.regionCode }
            : { type: 'NEARBY' as const, lat: point.lat, lng: point.lng, radiusM: 500 as const };
        const result = await around(
          discovery,
          { query: query.trim(), category, page: index, scope },
          signal,
        );
        return { point, result };
      },
  };
}
