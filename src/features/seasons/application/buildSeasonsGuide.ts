import type { Village } from '@/features/hanok-archive/public/catalog';
import {
  containsHangul,
  localizeKoreanAddress,
  localizeKoreanPlaceName,
  localizeRegionLabel,
  normalizePlaceLocale,
  type SupportedPlaceLocale,
} from '@/shared/utils/romanizeKorean';
import { SEASON_ORDER, type SeasonId } from '../domain/seasons';
import { canonicalPlaceId } from '../domain/placeId';

export { seasonForMonth } from '../domain/seasons';

export interface LiveSeasonPlace {
  placeId: string;
  name?: string;
  description?: string;
  address?: string | null;
  images?: { url: string; alt: string }[];
  coordinates?: { lat: number; lng: number } | null;
  region?: { name?: string | null } | null;
  category?: string;
}

export interface SeasonPlace {
  id: string;
  name: string;
  region: string;
  address: string;
  description: string;
  image: string;
  lat: number | null;
  lng: number | null;
  source: 'live' | 'snapshot';
  imageSource: 'live' | 'snapshot';
  snapshotAt: string;
}

export interface SeasonScene {
  id: SeasonId;
  name: string;
  title: string;
  thought: string;
  detail: string;
  focus: string;
  placeIds: readonly [string, string];
  places: SeasonPlace[];
  nearbyPlaces: SeasonPlace[];
}

const SCENES: Record<SeasonId, Omit<SeasonScene, 'places' | 'nearbyPlaces'>> = {
  spring: {
    id: 'spring', name: '봄', title: '마당에 빛이 머무는 계절.',
    thought: '집 한 채보다 마을의 자리를 먼저 보세요.',
    detail: '땅의 높낮이와 담장 사이를 따라 걸으면 한옥이 풍경과 맺은 관계가 보입니다.',
    focus: '종택 한 채만 보지 말고, 양동마을의 길과 다른 집들이 놓인 높낮이도 함께 살펴보세요.',
    placeIds: ['129518', '128953'],
  },
  summer: {
    id: 'summer', name: '여름', title: '바람이 지나는 집.',
    thought: '마루와 열린 공간을 가까이 읽는 계절.',
    detail: '나무로 만든 자리와 집 주변의 지형을 함께 살펴보세요.',
    focus: '집의 경계에서 잠시 멈춰 서서, 마당과 주변 지형이 어떻게 이어지는지 살펴보세요.',
    placeIds: ['125925', '2000648'],
  },
  autumn: {
    id: 'autumn', name: '가을', title: '나무의 시간이 드러나는 계절.',
    thought: '기둥과 담장에 남은 세월을 천천히 봅니다.',
    detail: '한옥의 모양뿐 아니라 그 집이 이어온 사람들의 시간을 읽어보세요.',
    focus: '소산마을의 길에서 양소당을 바라보며, 종택과 마을이 만나는 자리를 눈여겨보세요.',
    placeIds: ['1877312', '126417'],
  },
  winter: {
    id: 'winter', name: '겨울', title: '고요한 지붕 아래, 다시 집으로.',
    thought: '닫힌 문과 열린 마당의 대비를 느껴보세요.',
    detail: '찬 계절을 지나는 집의 경계와 생활을 떠올려 봅니다.',
    focus: '지붕선과 담장, 집 바깥의 풍경을 한눈에 놓고 천천히 비교해 보세요.',
    placeIds: ['1972030', '231931'],
  },
};

export const SEASON_PLACE_IDS = SEASON_ORDER.flatMap((id) => SCENES[id].placeIds);

function safeImage(url: string | undefined | null): string | null {
  if (url?.startsWith('http://')) return `https://${url.slice(7)}`;
  return url?.startsWith('https://') ? url : null;
}

// Localized excerpts from the eight editorial entries in hanokVillages.fallback.json.
const SEASON_SUMMARIES: Record<string, Record<'en' | 'ja' | 'zh', string>> = {
  '129518': { en: 'This is the ancestral home of the Gyeongju Son family in Yangdong Village.', ja: '良洞村にある慶州孫氏の宗家です。', zh: '这里是良洞村庆州孙氏家族的宗宅。' },
  '128953': { en: 'Old stone walls line the lanes between historic homes in this village in Damyang.', ja: '潭陽のこの村では、古い家々の間に石垣の小道が続きます。', zh: '潭阳村落的古宅之间，保留着石墙小巷。' },
  '125925': { en: 'The house faces Baebangsan to the northeast, with Seolhwasan behind it to the west.', ja: '西に雪華山を背負い、北東に排芳山を望む古宅です。', zh: '古宅西靠雪华山，向东北可望排芳山。' },
  '2000648': { en: 'This home in Hahoe Village took its present form during the reign of King Cheoljong.', ja: '河回村のこの家は、哲宗の時代に現在の姿になりました。', zh: '河回村的这座宅院在哲宗时期形成了如今的格局。' },
  '1877312': { en: 'Yangsodang is the ancestral home of the Andong Kim family in Sosan Village.', ja: '安東の素山村にある安東金氏の宗家です。', zh: '这座宗宅位于安东素山村，属于安东金氏家族。' },
  '126417': { en: 'Yun Seon-do lived at this family home in Haenam.', ja: '海南にある尹善道が暮らした家です。', zh: '尹善道曾居住在海南的这座宅院。' },
  '1972030': { en: 'This historic house in Jeongseon is a designated cultural heritage site of Gangwon.', ja: '旌善にある江原特別自治道指定の有形文化遺産です。', zh: '这座旌善古宅被指定为江原特别自治道有形文化遗产。' },
  '231931': { en: 'Also known as the home of Yun Jeung, this house opens out toward the village.', ja: '尹拯の古宅とも呼ばれ、村に向かって開かれています。', zh: '这座古宅又名尹拯故居，朝村庄一侧敞开。' },
};

const CURATED_SEASON_PLACE_NAMES: Record<string, Partial<Record<Exclude<SupportedPlaceLocale, 'ko'>, string>>> = {
  '129518': {
    en: 'Songcheomjongtaek House, Yangdong Village',
    ja: '慶州良洞村 松添宗宅',
    zh: '庆州良洞村 松添宗宅',
  },
  '128953': {
    en: 'Samjinae Village, Changpyeong',
    ja: '潭陽 昌平三支内マウル',
    zh: '潭阳 昌平三支内村',
  },
  '125925': {
    en: 'Maengssi Haengdan House (Maeng Saseong House)',
    ja: '牙山 孟氏杏壇（孟思誠古宅）',
    zh: '牙山 孟氏杏坛（孟思诚古宅）',
  },
  '2000648': {
    en: 'Bukchondaek House, Hahoe Village',
    ja: '河回 北村宅',
    zh: '河回 北村宅',
  },
  '1877312': {
    en: 'Yangsodang House, Andong',
    ja: '安東 養素堂',
    zh: '安东 养素堂',
  },
  '126417': {
    en: 'Nokudang House of the Haenam Yun Clan',
    ja: '海南尹氏 緑雨堂一帯',
    zh: '海南尹氏 绿雨堂一带',
  },
  '1972030': {
    en: 'Sangyujae House, Jeongseon',
    ja: '旌善 尚有斎',
    zh: '旌善 尚有斋',
  },
  '231931': {
    en: 'Myeongjae Gotaek House, Nonsan',
    ja: '論山 明斎古宅',
    zh: '论山 明斋古宅',
  },
};

const CATEGORY_CONTEXT_BY_LOCALE: Record<SupportedPlaceLocale, Record<string, string>> = {
  ko: {
    HANOK: '한옥으로 분류된 장소입니다.',
    HANOK_STAY: '한옥 숙박 장소로 분류된 곳입니다.',
    HANOK_VILLAGE: '한옥마을로 분류된 장소입니다.',
    HANOK_HOTEL: '한옥 숙박 장소로 분류된 곳입니다.',
    GOTAEK: '고택으로 분류된 장소입니다.',
    DEFAULT: '한옥 관련 장소로 분류된 곳입니다.',
  },
  en: {
    HANOK: 'Traditional hanok heritage site.',
    HANOK_STAY: 'Traditional hanok stay.',
    HANOK_VILLAGE: 'Traditional hanok village.',
    HANOK_HOTEL: 'Traditional hanok stay.',
    GOTAEK: 'Historic Korean noble residence (gotaek).',
    DEFAULT: 'Traditional Korean hanok site.',
  },
  ja: {
    HANOK: '伝統的な韓屋のスポットです。',
    HANOK_STAY: '韓屋ステイとして分類された場所です。',
    HANOK_VILLAGE: '伝統的な韓屋村です。',
    HANOK_HOTEL: '韓屋ステイとして分類された場所です。',
    GOTAEK: '歴史ある古宅です。',
    DEFAULT: '韓屋ゆかりのスポットです。',
  },
  zh: {
    HANOK: '传统韩屋景点。',
    HANOK_STAY: '传统韩屋住宿地。',
    HANOK_VILLAGE: '传统韩屋村。',
    HANOK_HOTEL: '传统韩屋住宿地。',
    GOTAEK: '历史古宅。',
    DEFAULT: '韩国传统韩屋景点。',
  },
};

function localizeSeasonPlaceName(id: string, name: string, locale: SupportedPlaceLocale): string {
  if (locale === 'ko' || !containsHangul(name)) return name;
  const rawId = id.replace(/^p-tourapi-/, '');
  const curated = CURATED_SEASON_PLACE_NAMES[rawId]?.[locale];
  return curated ?? localizeKoreanPlaceName(name, locale);
}

function localizeSeasonDescription(
  description: string,
  locale: SupportedPlaceLocale,
  category?: string,
): string {
  if (locale === 'ko') return description;
  if (description && !containsHangul(description)) return description;
  const map = CATEGORY_CONTEXT_BY_LOCALE[locale];
  return map[category ?? ''] ?? map.DEFAULT;
}

function snapshotPlace(village: Village, snapshotAt: string, locale: SupportedPlaceLocale): SeasonPlace {
  const category = village.type === '한옥스테이' ? 'HANOK_STAY' : village.type === '민속마을' ? 'HANOK_VILLAGE' : 'HANOK';
  return {
    id: village.id,
    name: localizeSeasonPlaceName(village.id, village.name, locale),
    region: localizeRegionLabel(village.region, locale),
    address: localizeKoreanAddress(village.addr, locale),
    description: localizeSeasonDescription(village.summary || village.overview, locale, category),
    image: village.image!,
    lat: village.lat,
    lng: village.lng,
    source: 'snapshot',
    imageSource: 'snapshot',
    snapshotAt,
  };
}

function distanceSquared(a: Village, lat: number, lng: number): number {
  const north = (a.lat! - lat) * 111;
  const east = (a.lng! - lng) * 88;
  return north * north + east * east;
}

export function buildSeasonsGuide({ villages, liveDetails = new Map(), liveNearbyByLead, snapshotAt, locale }: {
  villages: Village[];
  liveDetails?: Map<string, LiveSeasonPlace>;
  liveNearbyByLead?: Map<string, LiveSeasonPlace[]>;
  snapshotAt: string;
  locale?: string;
}): SeasonScene[] {
  const targetLocale = normalizePlaceLocale(locale);
  const fallback = new Map(villages.map((village) => [village.id, village]));

  return SEASON_ORDER.map((season) => {
    const scene = SCENES[season];
    const places = scene.placeIds.flatMap((id): SeasonPlace[] => {
      const saved = fallback.get(id);
      if (!saved?.image) return [];
      const candidate = liveDetails.get(id);
      const live = candidate?.placeId === canonicalPlaceId(id) || candidate?.placeId === id ? candidate : undefined;
      const liveImage = safeImage(live?.images?.[0]?.url);
      return [{
        id,
        name: localizeSeasonPlaceName(id, live?.name?.trim() || saved.name, targetLocale),
        region: localizeRegionLabel(saved.region, targetLocale),
        address: localizeKoreanAddress(live?.address?.trim() || saved.addr, targetLocale),
        description: targetLocale !== 'ko' && (!live?.description?.trim() || containsHangul(live.description))
          ? SEASON_SUMMARIES[id][targetLocale]
          : live?.description?.trim() || saved.summary || saved.overview,
        image: liveImage || saved.image,
        lat: live?.coordinates?.lat ?? saved.lat,
        lng: live?.coordinates?.lng ?? saved.lng,
        source: live ? 'live' : 'snapshot',
        imageSource: liveImage ? 'live' : 'snapshot',
        snapshotAt,
      }];
    });
    const lead = places[0];
    const snapshotNearby = lead && lead.lat !== null && lead.lng !== null
      ? villages.filter((village) => village.image && village.lat !== null && village.lng !== null && !scene.placeIds.includes(village.id))
        .sort((a, b) => distanceSquared(a, lead.lat!, lead.lng!) - distanceSquared(b, lead.lat!, lead.lng!) || a.id.localeCompare(b.id))
        .map((village) => snapshotPlace(village, snapshotAt, targetLocale))
      : [];
    const liveNearby = (liveNearbyByLead?.get(scene.placeIds[0]) ?? [])
      .filter((item) => item.placeId && item.name?.trim() && item.coordinates && Number.isFinite(item.coordinates.lat) && Number.isFinite(item.coordinates.lng))
      .map((item): SeasonPlace => {
        const recorded = fallback.get(item.placeId.replace(/^p-tourapi-/, ''));
        const liveImage = safeImage(item.images?.[0]?.url);
        const rawRegion = item.region?.name?.trim() || recorded?.region || '주변 한옥';
        const rawAddress = item.address?.trim() || recorded?.addr || item.region?.name?.trim() || '';
        const rawDescription = item.description?.trim() || recorded?.summary || recorded?.overview || CATEGORY_CONTEXT_BY_LOCALE.ko[item.category ?? ''] || CATEGORY_CONTEXT_BY_LOCALE.ko.DEFAULT;
        return {
          id: item.placeId,
          name: localizeSeasonPlaceName(item.placeId, item.name!.trim(), targetLocale),
          region: localizeRegionLabel(rawRegion, targetLocale),
          address: localizeKoreanAddress(rawAddress, targetLocale),
          description: localizeSeasonDescription(rawDescription, targetLocale, item.category),
          image: liveImage || safeImage(recorded?.image) || '',
          lat: item.coordinates!.lat,
          lng: item.coordinates!.lng,
          source: 'live',
          imageSource: liveImage ? 'live' : 'snapshot',
          snapshotAt,
        };
      });
    const seen = new Set(scene.placeIds.map(canonicalPlaceId));
    const nearbyPlaces = [...liveNearby, ...snapshotNearby].filter((place) => {
      const id = canonicalPlaceId(place.id);
      if (seen.has(id)) return false;
      seen.add(id);
      return true;
    }).slice(0, 8);
    return { ...scene, places, nearbyPlaces };
  });
}
