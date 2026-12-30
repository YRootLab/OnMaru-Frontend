export const categories = { ALL: '전체', HANOK: '한옥·명소', FOOD: '음식점', CAFE: '카페', STAY: '숙소' };
export type Category = keyof typeof categories;
type Point = { lat: number; lng: number };
export type Search = { query: string; category: Category; page: number; nearby?: Point & { radiusM: number } };
type Place = Point & {
  placeId: string; category: Category; label?: string; name: string; address: string; distanceM: number | null;
};
export type Results = { items: Place[]; hasMore: boolean };
