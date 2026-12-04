/**
 * 사용자 반응 종류. BE `JourneyReactionType`과 1:1로 맞춘다.
 * 자유입력 내용·칩 문구·질문 원문은 포함하지 않는다(종류와 이벤트 ID만 전송).
 */
export const JOURNEY_REACTION_TYPES = [
  'CLARIFICATION_CHOICE',
  'CLARIFICATION_FREE_INPUT',
  'CLARIFICATION_SKIP',
  'CHIP_EDIT',
  'CARD_CLICK',
  'LIKE',
  'DISLIKE',
  'NO_RESPONSE_EXIT',
] as const;

export type JourneyReactionType = (typeof JOURNEY_REACTION_TYPES)[number];
