import type { ExplorationSummary, ExplorationTurn } from "../../domain/conversation";
import type { JourneyProgress } from "../../domain/journeyProgress";
import type { JourneyReactionType } from "../../domain/journeyReaction";

export type ClarificationAnswer = {
  clarificationId: string;
  slot?: string | null;
  optionId?: string | null;
  choiceId: string | null;
  text: string | null;
  skip?: boolean;
};

export type ChatProps = {
  explorations: ExplorationSummary[];
  activeExplorationId: string | null;
  turns: ExplorationTurn[];
  pendingQuery: string | null;
  progress: JourneyProgress | null;
  onToggleProgress?: () => void;
  loading: boolean;
  loadingOlder: boolean;
  hasOlderTurns: boolean;
  historyFailed?: boolean;
  onRetryHistory?: () => Promise<void>;
  error: string | null;
  onSelectConversation: (explorationId: string | null) => void;
  onDeleteConversation?: (explorationId: string) => void;
  onLoadOlder: () => void;
  onSend: (
    query: string,
    clarificationAnswer?: ClarificationAnswer,
  ) => Promise<void | boolean>;
  onCancel: () => Promise<void>;
  /** 턴에 대한 내용 없는 사용자 반응을 알린다(issue #475). 실패해도 UI에는 영향이 없다. */
  onReaction?: (turnId: string, type: JourneyReactionType) => void;
  credits?: {
    unlimited?: boolean;
    remainingMonthlyCredits: number;
    monthlyLimit?: number;
    usedMonthlyCredits?: number;
    nextResetDate: string;
    dailyLimit?: number | null;
    remainingDailyCredits?: number | null;
    dailyResetAt?: string | null;
  } | null;
  creditsLoading?: boolean;
  creditsUnavailable?: boolean;
};
