export { KAKAO_SDK_SRC } from '@/features/map/public/sdk';
export { useKakaoSdkLoad } from '@/features/map/public/sdk';
export type { KakaoMap } from '@/features/map/types';
import { locateStops } from './application/map';
import { locate } from './infrastructure/map';
import type { Stop } from './domain/plan';

export { drawRoute, initialize } from './infrastructure/map';
export const resolveStops = (stops: Stop[]) => locateStops(stops, locate);
export { bindMapCursors } from './infrastructure/mapCursors';
export { loadWarmth, onViewChange, placeWarmth, warmthView } from './infrastructure/warmth';
