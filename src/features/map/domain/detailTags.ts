type Kind = { ko: string; en: string; same: string[] };

/** `same`: 백엔드 콘텐츠 태그 중 분류와 뜻이 같아 다시 보여줄 필요가 없는 말 */
const KINDS: Record<string, Kind> = {
  stay: { ko: '숙소', en: 'Stay', same: ['숙박', '스테이', '숙박시설', 'accommodation', 'lodging'] },
  experience: { ko: '체험', en: 'Activity', same: ['전통체험', '체험프로그램', 'experience'] },
  culture: { ko: '문화유산', en: 'Heritage', same: ['문화재', '국가유산'] },
  festival: { ko: '축제', en: 'Festival', same: ['지역축제'] },
  food: { ko: '맛집', en: 'Restaurant', same: ['음식점', '식당', 'food'] },
  cafe: { ko: '카페', en: 'Café', same: ['찻집', 'cafe'] },
  market: { ko: '전통시장', en: 'Market', same: ['시장', '재래시장'] },
};
const SPOT: Kind = { ko: '명소', en: 'Attraction', same: ['관광명소', '관광지'] };

const key = (value: string) => value.replace(/[#\s]/g, '').toLowerCase();

/** 상세 패널 제목 아래 태그. '한옥' 배지는 따로 그리므로 여기에는 넣지 않는다. */
export function detailTags(input: {
  category?: string;
  hanok: boolean;
  english: boolean;
  contentTags?: string[] | null;
}): string[] {
  const known = KINDS[input.category ?? ''];
  // 한옥 배지가 있으면 '명소'는 더 알려 주는 것이 없다.
  const kind = known ?? (input.hanok ? undefined : SPOT);
  const seen = new Set(['', ...(kind ? [kind.ko, kind.en, ...kind.same].map(key) : [])]);
  const extra = (input.contentTags ?? []).filter((tag) => {
    const plain = key(tag);
    const id = input.hanok ? plain.replace(/^(한옥|hanok)/, '') : plain;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  return [
    ...(kind ? [input.english ? kind.en : kind.ko] : []),
    ...extra.slice(0, 4).map((tag) => `#${tag.trim().replace(/^#+\s*/, '')}`),
  ];
}
