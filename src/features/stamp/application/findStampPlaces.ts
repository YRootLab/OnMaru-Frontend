import type { StampRepository } from './ports';
import { loadStampEligibility } from './loadStampEligibility';

// Public map viewports only. These do not determine whether a visit qualifies.
export const stampAreas: Record<string, [string, string]> = {
  stamp_bukchon: ['북촌', '126.975,37.57,126.999,37.59'],
  stamp_eunpyeong: ['은평', '126.906,37.618,126.96,37.66'],
  stamp_jeonju: ['전주', '127.13642,35.80694,127.16832,35.82211'],
  stamp_hwaseong: ['수원', '126.98,37.25,127.05,37.32'],
  stamp_gangneung: ['강릉', '128.78,37.68,129.05,37.91'],
  stamp_oeam: ['아산', '126.87,36.68,127.1,36.9'],
  stamp_unjoru: ['구례', '127.39,35.12,127.63,35.32'],
  stamp_andong: ['안동', '128.45,36.46,128.9,36.78'],
  stamp_yangdong: ['경주', '129.14,35.74,129.32,36.05'],
  stamp_jeju_seongup: ['제주', '126.2,33.17,126.95,33.43'],
};

export interface StampPlace { placeId: string; name: string; summary?: string }
export type StampPlaceSearch = (bbox: string, signal: AbortSignal) => Promise<StampPlace[]>;

export async function findStampPlaces(
  code: string, search: StampPlaceSearch, repository: Pick<StampRepository, 'getEligibility'>, signal: AbortSignal,
) {
  const area = stampAreas[code];
  if (!area) return [];
  const places = await search(area[1], signal);
  signal.throwIfAborted();
  const items = await loadStampEligibility(repository, places.map(place => place.placeId));
  const allowed = new Set(items.filter(item => item.eligible && item.regionCodes.includes(code)).map(item => item.placeId));
  return places.filter(place => allowed.has(place.placeId));
}
