/** 사진과 소개글을 확인한 대표 고택. 상세 내용은 장소 API에서 받는다. */
export const TODAY_HANOK_IDS = [
  'p-tourapi-125800', // 강릉 선교장
  'p-tourapi-128560', // 안동 임청각
  'p-tourapi-231931', // 논산 명재고택
  'p-tourapi-128994', // 구례 운조루 고택
  'p-tourapi-319577', // 경주 독락당
  'p-tourapi-2822429', // 아산 외암마을 건재고택
  'p-tourapi-231907', // 정읍 김명관 고택
  'p-tourapi-129518', // 경주 양동마을 송첨종택
  'p-tourapi-231909', // 안동 예안이씨 충효당
  'p-tourapi-1626699', // 아산 외암마을 참판댁
] as const;

/** 한국 날짜가 바뀔 때마다 다음 고택으로 넘어간다. */
export function todayHanokId(now = Date.now()): string {
  const day = Math.floor((now + 9 * 3_600_000) / 86_400_000);
  return TODAY_HANOK_IDS[day % TODAY_HANOK_IDS.length];
}
