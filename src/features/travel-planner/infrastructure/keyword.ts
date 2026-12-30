import { manualVisit, type ManualVisit } from '@/features/planner/application/planner';
import { validPosition } from '../application/map';

type Hit = {
  place_name: string;
  x: string;
  y: string;
  category_group_code: string;
  road_address_name?: string;
  address_name?: string;
};
const kinds: Record<string, ManualVisit['category']> = {
  FD6: 'FOOD',
  CE7: 'CAFE',
  AD5: 'STAY',
  AT4: 'SIGHT',
};
export type LocalPlace = ManualVisit & { address: string };
export type Around = { lat: number; lng: number; radius: number; group?: string };

export function keyword(query: string, page = 1, around?: Around) {
  return new Promise<{ items: LocalPlace[]; more: boolean }>((resolve, reject) => {
    const sdk = window.kakao?.maps?.services;
    if (!sdk?.Places) return reject(new Error('Map unavailable'));
    const search = new sdk.Places();
    const timeout = window.setTimeout(() => reject(new Error('Timeout')), 8000);
    search.keywordSearch(query, (hits: Hit[], status: string, pagination?: { hasNextPage: boolean }) => {
      window.clearTimeout(timeout);
      if (status === 'ZERO_RESULT') return resolve({ items: [], more: false });
      if (status !== sdk.Status.OK || !Array.isArray(hits)) return reject(new Error('Search failed'));
      resolve({
        more: !!pagination?.hasNextPage,
        items: hits.flatMap((hit) => {
          if (
            typeof hit?.place_name !== 'string' ||
            typeof hit.x !== 'string' ||
            typeof hit.y !== 'string' ||
            !hit.x.trim() ||
            !hit.y.trim()
          )
            return [];
          const visit = manualVisit(hit.place_name, kinds[hit.category_group_code] ?? 'OTHER');
          const point = { lat: Number(hit.y), lng: Number(hit.x) };
          return visit && validPosition(point)
            ? [{ ...visit, point, address: hit.road_address_name || hit.address_name || '' }]
            : [];
        }),
      });
    }, {
      page,
      ...(around && {
        location: new window.kakao.maps.LatLng(around.lat, around.lng),
        radius: around.radius,
        ...(around.group && { category_group_code: around.group }),
      }),
    });
  });
}
