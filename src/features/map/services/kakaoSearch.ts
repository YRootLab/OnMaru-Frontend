import type { Results } from '../domain/catalogSearch';

type Place = Results['items'][number];
type Hit = {
  id: string; place_name: string; x: string; y: string;
  category_group_name?: string; road_address_name?: string; address_name?: string;
};

// The catalog covers hanok, food, cafes and stays only. Kakao fills in landmarks, stations and beaches.
export function kakaoSearch(query: string): Promise<Place[]> {
  const services = typeof window === 'undefined' ? undefined : window.kakao?.maps?.services;
  if (!services?.Places) return Promise.resolve([]);
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve([]), 3000);
    new services.Places().keywordSearch(query, (hits: Hit[], status: string) => {
      clearTimeout(timer);
      resolve(status !== services.Status.OK || !Array.isArray(hits) ? [] : hits
        .map((hit): Place => ({
          placeId: 'kakao:' + hit.id, category: 'ALL', label: hit.category_group_name || '장소',
          name: hit.place_name, address: hit.road_address_name || hit.address_name || '',
          lat: Number(hit.y), lng: Number(hit.x), distanceM: null,
        }))
        .filter((place) => place.lat && place.lng));
    });
  });
}

const plain = (name: string) => name.replace(/\s/g, '');
export function mergePlaces(first: Place[], rest: Place[]) {
  return [...first, ...rest.filter((place) => !first.some((other) =>
    plain(other.name) === plain(place.name) &&
    Math.abs(other.lat - place.lat) < 0.002 && Math.abs(other.lng - place.lng) < 0.002))];
}
