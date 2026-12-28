export interface StampArtwork {
  colorSrc: string;
  graySrc: string;
}

export const STAMP_DISPLAY_ORDER = [
  'stamp_bukchon',
  'stamp_eunpyeong',
  'stamp_jeonju',
  'stamp_night_hanok',
  'stamp_hwaseong',
  'stamp_gangneung',
  'stamp_oeam',
  'stamp_unjoru',
  'stamp_andong',
  'stamp_yangdong',
  'stamp_jeju_seongup',
  'stamp_national_master',
] as const;

const STAMP_DISPLAY_NAMES: Readonly<Record<string, string>> = {
  stamp_bukchon: '북촌',
  stamp_eunpyeong: '은평',
  stamp_jeonju: '전주',
  stamp_night_hanok: '달빛 야행인',
  stamp_hwaseong: '수원',
  stamp_gangneung: '강릉',
  stamp_oeam: '아산',
  stamp_unjoru: '구례',
  stamp_andong: '안동',
  stamp_yangdong: '경주',
  stamp_jeju_seongup: '제주',
  stamp_national_master: '팔도어보',
};

export const STAMP_ARTWORK_BY_ID: Readonly<Record<string, StampArtwork>> = {
  stamp_bukchon: {
    colorSrc: '/images/stamps/stamp_bukchon-color.webp',
    graySrc: '/images/stamps/stamp_bukchon-gray.webp',
  },
  stamp_eunpyeong: {
    colorSrc: '/images/stamps/stamp_eunpyeong-color.webp',
    graySrc: '/images/stamps/stamp_eunpyeong-gray.webp',
  },
  stamp_hwaseong: {
    colorSrc: '/images/stamps/stamp_hwaseong-color.webp',
    graySrc: '/images/stamps/stamp_hwaseong-gray.webp',
  },
  stamp_gangneung: {
    colorSrc: '/images/stamps/stamp_gangneung-color.webp',
    graySrc: '/images/stamps/stamp_gangneung-gray.webp',
  },
  stamp_oeam: {
    colorSrc: '/images/stamps/stamp_oeam-color.webp',
    graySrc: '/images/stamps/stamp_oeam-gray.webp',
  },
  stamp_jeonju: {
    colorSrc: '/images/stamps/stamp_jeonju-color.webp',
    graySrc: '/images/stamps/stamp_jeonju-gray.webp',
  },
  stamp_unjoru: {
    colorSrc: '/images/stamps/stamp_unjoru-color.webp',
    graySrc: '/images/stamps/stamp_unjoru-gray.webp',
  },
  stamp_andong: {
    colorSrc: '/images/stamps/stamp_andong-color.webp',
    graySrc: '/images/stamps/stamp_andong-gray.webp',
  },
  stamp_yangdong: {
    colorSrc: '/images/stamps/stamp_yangdong-color.webp',
    graySrc: '/images/stamps/stamp_yangdong-gray.webp',
  },
  stamp_jeju_seongup: {
    colorSrc: '/images/stamps/stamp_jeju_seongup-color.webp',
    graySrc: '/images/stamps/stamp_jeju_seongup-gray.webp',
  },
  stamp_night_hanok: {
    colorSrc: '/images/stamps/stamp_night_hanok-color.webp',
    graySrc: '/images/stamps/stamp_night_hanok-gray.webp',
  },
  stamp_national_master: {
    colorSrc: '/images/stamps/stamp_national_master-color.webp',
    graySrc: '/images/stamps/stamp_national_master-gray.webp',
  },
};

export function getStampArtwork(stampId: string): StampArtwork | null {
  return STAMP_ARTWORK_BY_ID[stampId] ?? null;
}

export function getStampDisplayName(stampId: string, fallback: string): string {
  return STAMP_DISPLAY_NAMES[stampId] ?? fallback;
}

export function getStampDisplayOrder(stampId: string): number {
  const index = STAMP_DISPLAY_ORDER.indexOf(stampId as (typeof STAMP_DISPLAY_ORDER)[number]);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}
