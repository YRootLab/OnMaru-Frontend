// 카테고리 코드→한글 라벨은 백엔드 /home/course-categories 가 단일 출처다.
// 프런트엔드는 그 맵을 받아 넘길 뿐, 라벨 값을 하드코딩하지 않는다.
export type CourseCategoryLabels = Readonly<Record<string, string>>;

export type HomeCourseTag = {
  label: string;
  kind: 'category' | 'content' | 'saved';
};

const normalizeTag = (value: string) => value.trim().replace(/^#+/, '').trim().replace(/\s+/g, ' ');
// 백엔드 태그("한옥숙박")와 카테고리 라벨("한옥 숙박")은 띄어쓰기만 다른 경우가 많아
// 중복 판정 시 공백을 모두 제거해 비교한다.
const comparisonKey = (value: string) => normalizeTag(value).toLocaleLowerCase('ko-KR').replace(/\s+/g, '');

export function getHomeCourseCategoryLabel(
  category?: string | null,
  labels?: CourseCategoryLabels,
): string {
  const normalized = category?.trim();
  if (!normalized) return '추천 장소';

  const mapped = labels?.[normalized.toUpperCase()];
  if (mapped) return mapped;

  // 라벨 API가 아직 안 왔거나 미등록 코드일 때의 안전한 폴백.
  return /[가-힣]/.test(normalized) ? normalized : '추천 장소';
}

export function buildHomeCourseTags(input: {
  category?: string | null;
  tags?: string[] | null;
  savedByMe?: boolean;
  labels?: CourseCategoryLabels;
}): HomeCourseTag[] {
  const category = getHomeCourseCategoryLabel(input.category, input.labels);
  const seen = new Set([comparisonKey(category)]);
  const contentLimit = input.savedByMe ? 1 : 2;
  const content = (input.tags ?? []).flatMap((raw) => {
    const label = normalizeTag(raw);
    const key = comparisonKey(label);

    if (!label || seen.has(key)) return [];

    seen.add(key);
    return [{ label, kind: 'content' as const }];
  }).slice(0, contentLimit);

  return [
    { label: category, kind: 'category' },
    ...content,
    ...(input.savedByMe ? [{ label: '저장됨', kind: 'saved' as const }] : []),
  ];
}
