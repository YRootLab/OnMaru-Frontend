import type { JourneyClarification, JourneyRunSnapshot } from '../api/journeyContract';
import type { ExplorationTurn } from './conversation';

const MAX_SAFE_QUERY_CODE_POINTS = 240;
const MAX_BACKEND_CLARIFICATION_ROUNDS = 3;

export type ClarificationAnswerDraft = {
  clarificationId: string;
  slot?: string | null;
  optionId?: string | null;
  choiceId: string | null;
  text: string | null;
  skip?: boolean;
};

const STAGE_MESSAGES: Record<string, string> = {
  INTERPRETING: '질문에서 여행 조건을 정리하고 있어요.',
  RETRIEVING: '조건에 맞는 장소와 정보를 찾고 있어요.',
  SELECTING_EVIDENCE: '관련 정보를 비교해 근거를 고르고 있어요.',
  GENERATING: '찾은 정보를 바탕으로 여정을 정리하고 있어요.',
  VALIDATING: '장소 정보와 추천 근거를 확인하고 있어요.',
  PERSISTING: '여정 결과를 준비하고 있어요.',
};

export function getJourneyStageMessage(stage: string | null | undefined): string {
  return (stage && STAGE_MESSAGES[stage]) || '여정을 준비하고 있어요.';
}

function truncateCodePoints(value: string, maxCodePoints: number): string {
  const chars = Array.from(value);
  if (chars.length <= maxCodePoints) return value;
  return chars.slice(0, maxCodePoints).join('').trim();
}

/**
 * 확정된 보드가 아직 없는 상태에서 직전 턴이 되묻기(CLARIFICATION_REQUIRED)로 끝났다면,
 * 백엔드 AI가 초기 여행 주제(예: "숲과 정원이 어우러져... 전통 숙소")를 잃지 않도록 후속 답변과 결합한다.
 */
export function composeClarificationFollowUpQuery(input: {
  query: string;
  turns: ReadonlyArray<Pick<ExplorationTurn, 'query' | 'response'>>;
  hasConfirmedBoard: boolean;
}): string {
  const trimmed = input.query.trim();
  if (!trimmed || input.hasConfirmedBoard || input.turns.length === 0) {
    return trimmed;
  }

  const hasPriorCompletedBoard = input.turns.some(
    (turn) =>
      turn.response.status === 'COMPLETED' &&
      (turn.response.outcome === 'INITIAL_BOARD' || turn.response.outcome === 'PROPOSAL'),
  );
  if (hasPriorCompletedBoard) {
    return trimmed;
  }

  const lastTurn = input.turns[input.turns.length - 1];
  if (lastTurn.response.outcome !== 'CLARIFICATION_REQUIRED') {
    return trimmed;
  }

  if (trimmed.includes('말고')) {
    return trimmed;
  }

  const baseQuery = input.turns[0]?.query.trim() ?? '';
  if (!baseQuery || trimmed === baseQuery || trimmed.includes(baseQuery)) {
    return trimmed;
  }

  return truncateCodePoints(`${baseQuery} (${trimmed})`, MAX_SAFE_QUERY_CODE_POINTS);
}

/**
 * 백엔드 ExplorationController.regionCode 및 validateClarificationAnswer 계약에 맞게
 * clarificationAnswer 페이로드를 정규화한다.
 * - 최신 런이 COMPLETED + CLARIFICATION_REQUIRED 이고 clarification.id 가 일치할 때만 전송
 * - choiceId 는 항상 null 로 두고 text 에 선택 라벨/자유 입력을 채워 백엔드 400 거절을 방지
 */
export function normalizeClarificationAnswer(input: {
  latestRun: Pick<JourneyRunSnapshot, 'status' | 'outcome' | 'clarification'> | null | undefined;
  answer?: ClarificationAnswerDraft;
  fallbackText: string;
}): ClarificationAnswerDraft | undefined {
  const latestRun = input.latestRun;
  const activeClarification: JourneyClarification | null =
    latestRun?.status === 'COMPLETED' && latestRun.outcome === 'CLARIFICATION_REQUIRED'
      ? latestRun.clarification
      : null;

  if (!activeClarification?.id) {
    return undefined;
  }

  const maxRounds =
    typeof activeClarification.maxRounds === 'number'
      ? Math.min(MAX_BACKEND_CLARIFICATION_ROUNDS, activeClarification.maxRounds)
      : MAX_BACKEND_CLARIFICATION_ROUNDS;
  if (typeof activeClarification.round === 'number' && activeClarification.round >= maxRounds) {
    return undefined;
  }

  if (input.answer && input.answer.clarificationId !== activeClarification.id) {
    return undefined;
  }

  const resolvedText = (input.answer?.text ?? input.fallbackText).trim();
  if (!resolvedText) {
    return undefined;
  }

  const normalized: ClarificationAnswerDraft = {
    clarificationId: activeClarification.id,
    choiceId: null,
    text: truncateCodePoints(resolvedText, 1000),
  };

  const slot = input.answer?.slot ?? activeClarification.slot ?? null;
  if (slot) normalized.slot = slot;
  if (input.answer?.optionId) normalized.optionId = input.answer.optionId;
  if (input.answer?.skip) normalized.skip = true;

  return normalized;
}
