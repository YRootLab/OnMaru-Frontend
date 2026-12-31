import type { StampBookResponse } from '@/features/stamp/public/activity';

// The map groups Seoul, Gyeonggi and Incheon into one metropolitan shape.
const regions: Record<string, string> = {
  stamp_bukchon: 'seoul', stamp_eunpyeong: 'seoul', stamp_hwaseong: 'seoul',
  stamp_gangneung: 'gangwon', stamp_oeam: 'chungnam', stamp_jeonju: 'jeonbuk',
  stamp_unjoru: 'jeonnam', stamp_andong: 'gyeongbuk', stamp_yangdong: 'gyeongbuk', stamp_jeju_seongup: 'jeju',
};
export const footprintTones = ['#e9edeb', '#ffd5b5', '#ffae76', '#f78338'] as const;
export function footprintTone(count: number) { return footprintTones[Math.min(3, Math.max(0, count))]; }
export function footprintRegions(book: StampBookResponse) {
  const stamps = book.stamps.filter(t => t.collected && t.triggerPlaceId && regions[t.code])
    .sort((a, b) => Date.parse(b.collectedAt || '') - Date.parse(a.collectedAt || ''));
  const counts = new Map<string, number>();
  for (const stamp of stamps) counts.set(regions[stamp.code], (counts.get(regions[stamp.code]) ?? 0) + 1);
  return { stamps, counts, regionOf: (code: string) => regions[code] };
}
