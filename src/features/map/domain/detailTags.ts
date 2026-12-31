/** 백엔드 콘텐츠 태그 중 분류와 뜻이 같아 다시 보여줄 필요가 없는 말 */
const SAME = {
  stay: ['숙소', '숙박', '스테이', '숙박시설', 'stay', 'accommodation', '宿泊', '住宿'],
  experience: ['체험', '전통체험', '체험프로그램', 'experience'],
  culture: ['문화유산', '문화재', '국가유산', 'heritage'],
  festival: ['축제', '지역축제', 'festival'],
  food: ['맛집', '음식점', '식당', 'restaurant', 'food'],
  cafe: ['카페', '찻집', 'café', 'cafe'],
  market: ['전통시장', '시장', '재래시장', 'market'],
  spot: ['명소', '관광명소', '관광지', 'attraction'],
};
export type DetailTagKind = keyof typeof SAME;

const key = (value: string) => value.replace(/[#\s]/g, '').toLowerCase();

/** 상세 패널 제목 아래 태그. '한옥' 배지는 따로 그리므로 여기에는 넣지 않는다. */
export function detailTags(input: {
  category?: string;
  hanok: boolean;
  label: (kind: DetailTagKind) => string;
  contentTags?: string[] | null;
}): string[] {
  const known = input.category && input.category in SAME ? (input.category as DetailTagKind) : 'spot';
  // 한옥 배지가 있으면 '명소'는 더 알려 주는 것이 없다.
  const kind = input.hanok && known === 'spot' ? null : known;
  const seen = new Set(['', ...(kind ? [input.label(kind), ...SAME[kind]].map(key) : [])]);
  const extra = (input.contentTags ?? []).filter((tag) => {
    const plain = key(tag);
    const id = input.hanok ? plain.replace(/^(한옥|hanok|韓屋|韩屋)/, '') : plain;
    if (seen.has(id)) return false;
    seen.add(id);
    return true;
  });
  return [
    ...(kind ? [input.label(kind)] : []),
    ...extra.slice(0, 4).map((tag) => `#${tag.trim().replace(/^#+\s*/, '')}`),
  ];
}
