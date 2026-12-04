import type { RunAccepted } from '../api/journeyApi';
import type { JourneyRunSnapshot, JourneySseFrame } from '../api/journeyContract';
import type {
  ConversationSnapshot,
  ExplorationPage,
  ExplorationTurnPage,
} from '../domain/conversation';
import type { JourneyReactionType } from '../domain/journeyReaction';

export interface ConversationRepository {
  listExplorations(input?: { limit?: number; cursor?: string }): Promise<ExplorationPage>;
  getExploration(explorationId: string): Promise<ConversationSnapshot>;
  listTurns(input: { explorationId: string; limit?: number; cursor?: string }): Promise<ExplorationTurnPage>;
  createExploration(input: { query: string; regionCode?: string | null; idempotencyKey: string }): Promise<RunAccepted>;
  createTurn(input: {
    explorationId: string;
    query: string;
    baseVersion: number;
    clientTurnId: string;
    clarificationAnswer?: { clarificationId: string; slot?: string | null; optionId?: string | null; choiceId: string | null; text: string | null; skip?: boolean } | null;
    idempotencyKey: string;
  }): Promise<RunAccepted>;
  getAcceptedSnapshots(accepted: RunAccepted): Promise<{ run: JourneyRunSnapshot; snapshot: ConversationSnapshot }>;
  subscribeToRunEvents(
    eventsUrl: string,
    onEvent: (frame: JourneySseFrame) => void,
    onError: (error: unknown) => void,
  ): () => void;
  cancelRun(input: { explorationId: string; runId: string; idempotencyKey: string }): Promise<JourneyRunSnapshot>;
  deleteExploration(input: { explorationId: string; idempotencyKey: string }): Promise<void>;
  /** 턴에 대한 내용 없는 사용자 반응을 기록한다. eventId는 멱등 키로도 쓰인다. */
  recordTurnReaction(input: { explorationId: string; turnId: string; eventId: string; type: JourneyReactionType }): Promise<void>;
}
