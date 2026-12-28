import type { StampRewardCode } from '../domain/models';

export const STAMP_CODES = [
  'stamp_bukchon', 'stamp_eunpyeong', 'stamp_hwaseong', 'stamp_gangneung',
  'stamp_oeam', 'stamp_jeonju', 'stamp_unjoru', 'stamp_andong',
  'stamp_yangdong', 'stamp_jeju_seongup', 'stamp_night_hanok',
  'stamp_national_master',
] as const;

export type StampCode = (typeof STAMP_CODES)[number];

export const REWARD_CODES = [
  'smile_profile', 'hanok_cover', 'travel_postcard',
] as const satisfies readonly StampRewardCode[];

export type StampAssetCode = StampCode | StampRewardCode;

/** API code is the only lookup key. Missing or invalid files fall back in presentation. */
export const STAMP_ASSET_MANIFEST: Readonly<Record<StampAssetCode, string | null>> = Object.freeze({
  stamp_bukchon: '/images/stamps/stamp_bukchon.svg',
  stamp_eunpyeong: '/images/stamps/stamp_eunpyeong.svg',
  stamp_hwaseong: '/images/stamps/stamp_hwaseong.svg',
  stamp_gangneung: '/images/stamps/stamp_gangneung.svg',
  stamp_oeam: '/images/stamps/stamp_oeam.svg',
  stamp_jeonju: '/images/stamps/stamp_jeonju.svg',
  stamp_unjoru: '/images/stamps/stamp_unjoru.svg',
  stamp_andong: '/images/stamps/stamp_andong.svg',
  stamp_yangdong: '/images/stamps/stamp_yangdong.svg',
  stamp_jeju_seongup: '/images/stamps/stamp_jeju_seongup.svg',
  stamp_night_hanok: '/images/stamps/stamp_night_hanok.svg',
  stamp_national_master: '/images/stamps/stamp_national_master.svg',
  smile_profile: null,
  hanok_cover: null,
  travel_postcard: null,
});

export function getStampArtwork(stampCode: string): string | null {
  return STAMP_CODES.includes(stampCode as StampCode)
    ? STAMP_ASSET_MANIFEST[stampCode as StampCode]
    : null;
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
