import type { StampRewardCode } from '../domain/models';

export const STAMP_CODES = [
  'stamp_bukchon', 'stamp_eunpyeong', 'stamp_hwaseong', 'stamp_gangneung',
  'stamp_oeam', 'stamp_jeonju', 'stamp_unjoru', 'stamp_andong',
  'stamp_yangdong', 'stamp_jeju_seongup', 'stamp_night_hanok',
  'stamp_national_master',
] as const;

export type StampCode = (typeof STAMP_CODES)[number];

export const STAMP_DISPLAY_ORDER: readonly StampCode[] = [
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
];

export const REWARD_CODES = [
  'smile_profile', 'hanok_cover', 'travel_postcard',
] as const satisfies readonly StampRewardCode[];

export type StampAssetCode = StampCode | StampRewardCode;

interface StampArtworkVariants {
  color: string;
  gray: string;
}

function stampAssets(code: StampCode): StampArtworkVariants {
  return {
    color: `/images/stamps/${code}.svg`,
    gray: `/images/stamps/gray/${code}.svg`,
  };
}

/** API code is the only lookup key. Missing or invalid files fall back in presentation. */
type StampAssetManifest = Record<StampCode, StampArtworkVariants | null> & Record<StampRewardCode, string | null>;

export const STAMP_ASSET_MANIFEST: Readonly<StampAssetManifest> = Object.freeze({
  stamp_bukchon: stampAssets('stamp_bukchon'),
  stamp_eunpyeong: stampAssets('stamp_eunpyeong'),
  stamp_hwaseong: stampAssets('stamp_hwaseong'),
  stamp_gangneung: stampAssets('stamp_gangneung'),
  stamp_oeam: stampAssets('stamp_oeam'),
  stamp_jeonju: stampAssets('stamp_jeonju'),
  stamp_unjoru: stampAssets('stamp_unjoru'),
  stamp_andong: stampAssets('stamp_andong'),
  stamp_yangdong: stampAssets('stamp_yangdong'),
  stamp_jeju_seongup: stampAssets('stamp_jeju_seongup'),
  stamp_night_hanok: stampAssets('stamp_night_hanok'),
  stamp_national_master: stampAssets('stamp_national_master'),
  smile_profile: '/images/stamps/smile-oni.png',
  hanok_cover: '/images/stamps/night-hanok-hero.png',
  travel_postcard: '/images/stamps/travel-postcard.png',
});

export function getStampArtwork(stampCode: string, collected: boolean): string | null {
  if (!STAMP_CODES.includes(stampCode as StampCode)) return null;
  const artwork = STAMP_ASSET_MANIFEST[stampCode as StampCode];
  return artwork?.[collected ? 'color' : 'gray'] ?? null;
}

export function getStampRewardArtwork(code: StampRewardCode): string | null {
  return STAMP_ASSET_MANIFEST[code];
}

export function safeStampColor(color: string): string {
  return /^#[\da-f]{6}$/i.test(color) ? color : '#505e66';
}

const STAMP_LABELS: Record<StampCode, string> = {
  stamp_bukchon: '북촌',
  stamp_eunpyeong: '은평',
  stamp_hwaseong: '수원',
  stamp_gangneung: '강릉',
  stamp_oeam: '아산',
  stamp_jeonju: '전주',
  stamp_unjoru: '구례',
  stamp_andong: '안동',
  stamp_yangdong: '경주',
  stamp_jeju_seongup: '제주',
  stamp_night_hanok: '달빛 야행인',
  stamp_national_master: '팔도어보',
};

export function compactStampName(code: string, serverName: string): string {
  return STAMP_CODES.includes(code as StampCode) ? STAMP_LABELS[code as StampCode] : serverName;
}

export function getStampDisplayOrder(code: string): number {
  const index = STAMP_DISPLAY_ORDER.indexOf(code as StampCode);
  return index === -1 ? Number.MAX_SAFE_INTEGER : index;
}
