import type { Page, Place as CatalogPlace } from '@/features/planner/application/planner';
import type { Plan, Place } from '../domain/plan';
export const categories: Record<string, string> = {
  HANOK: '한옥',
  FOOD: '음식점',
  CAFE: '카페',
  STAY: '숙소',
  SIGHT: '관광지',
  OTHER: '기타',
};
const modes: Record<string, string> = {
  WALK: '도보',
  CAR: '자동차',
  TRANSIT: '대중교통',
  BUS: '버스',
  SUBWAY: '지하철',
};
export function fromCatalog({ placeId, name, category, lat, lng }: CatalogPlace): Place {
  return { placeId, name, category: categories[category ?? ''] ?? '기타', lat, lng, publicCatalog: true };
}
export function fromAccount(page: Page): Plan {
  return {
    id: page.meta.planId,
    title: page.meta.title,
    start: page.meta.startDate,
    days: page.days.length,
    colors: [],
    stops: page.days.flatMap((d, day) =>
      d.stops.map((v) => {
        const leg = d.legs?.find((l) => l.fromStopId === v.stopId);
        return {
          id: v.stopId,
          name: v.name,
          day,
          start: v.arrivalMin ?? 0,
          duration: v.stayMin ?? 0,
          category: categories[v.kind ?? ''] ?? v.kind ?? '기타',
          lat: v.point?.lat,
          lng: v.point?.lng,
          placeId: v.placeId ?? undefined,
          note: v.memo ?? '',
          cost: v.costKrw ?? 0,
          travel: leg?.travelMin ?? 0,
          mode: modes[leg?.mode ?? ''] ?? '도보',
        };
      }),
    ),
  };
}
