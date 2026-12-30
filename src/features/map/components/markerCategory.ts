import { palette } from '@/design-system/tokens';
import { mapIconSvg, type MapIconName } from '@/features/map/utils/mapIconSvg';
import type { PlaceCategory } from '../types';

const CATEGORY_ICONS: Record<PlaceCategory, MapIconName> = {
  spot: 'landmark',
  culture: 'bookOpen',
  stay: 'home',
  food: 'utensils',
  cafe: 'coffee',
  experience: 'sparkles',
  festival: 'calendar',
  market: 'shoppingBag',
};

export function renderCategoryIconSvg(category: PlaceCategory, size = 15): string {
  return mapIconSvg(CATEGORY_ICONS[category] ?? 'landmark', size);
}


export const CATEGORY_STYLES: Record<
  PlaceCategory,
  {
    main: string;
    lightBg: string;
    lightBorder: string;
    border: string;
    clusterBg: string;
    iconSvg: string;
  }
> = {
  // [보고 배우다 그룹] 고택: kobalt[600], 문화유산: kobalt[700] (명도 1단계 차이)
  spot: {
    main: palette.kobalt[600],
    lightBg: palette.kobalt[50],
    lightBorder: palette.kobalt[200],
    border: palette.kobalt[600],
    clusterBg: palette.kobalt[600],
    iconSvg: renderCategoryIconSvg('spot', 14),
  },

  culture: {
    main: palette.kobalt[700],
    lightBg: palette.kobalt[50],
    lightBorder: palette.kobalt[200],
    border: palette.kobalt[700],
    clusterBg: palette.kobalt[700],
    iconSvg: renderCategoryIconSvg('culture', 14),
  },

  // [머물다 그룹] 숙소: jangmi[600]
  stay: {
    main: palette.jangmi[600],
    lightBg: palette.jangmi[50],
    lightBorder: palette.jangmi[200],
    border: palette.jangmi[600],
    clusterBg: palette.jangmi[600],
    iconSvg: renderCategoryIconSvg('stay', 14),
  },

  // [먹다 그룹] 전통 맛집: cheongrok[700], 한옥 카페: cheongrok[600], 전통 시장: cheongrok[800]
  // 클러스터 숫자 뱃지 배경은 작은 글씨 대비 확보를 위해 먹다 그룹은 cheongrok[800] 사용
  food: {
    main: palette.cheongrok[700],
    lightBg: palette.cheongrok[50],
    lightBorder: palette.cheongrok[200],
    border: palette.cheongrok[700],
    clusterBg: palette.cheongrok[800],
    iconSvg: renderCategoryIconSvg('food', 14),
  },

  cafe: {
    main: palette.cheongrok[600],
    lightBg: palette.cheongrok[50],
    lightBorder: palette.cheongrok[200],
    border: palette.cheongrok[600],
    clusterBg: palette.cheongrok[800],
    iconSvg: renderCategoryIconSvg('cafe', 14),
  },

  market: {
    main: palette.cheongrok[800],
    lightBg: palette.cheongrok[50],
    lightBorder: palette.cheongrok[200],
    border: palette.cheongrok[800],
    clusterBg: palette.cheongrok[800],
    iconSvg: renderCategoryIconSvg('market', 14),
  },

  // [놀다 그룹] 전통 체험: jaha[500], 축제: jaha[600] (명도 1단계 차이)
  experience: {
    main: palette.jaha[500],
    lightBg: palette.jaha[50],
    lightBorder: palette.jaha[200],
    border: palette.jaha[500],
    clusterBg: palette.jaha[500],
    iconSvg: renderCategoryIconSvg('experience', 14),
  },

  festival: {
    main: palette.jaha[600],
    lightBg: palette.jaha[50],
    lightBorder: palette.jaha[200],
    border: palette.jaha[600],
    clusterBg: palette.jaha[600],
    iconSvg: renderCategoryIconSvg('festival', 14),
  },
};
