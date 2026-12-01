import type { JourneyBoard, JourneyProposal, ResourceRef } from '../types/exploration.types';
import type {
  JourneyRunSnapshot,
  JourneySchemaVersion,
  JourneySupportType,
  UnverifiedConditionsStatus,
} from '../api/journeyContract';

export type ExplorationSummary = {
  explorationId: string;
  title: string;
  lastUserQueryPreview: string | null;
  latestRunStatus: JourneyRunSnapshot['status'] | null;
  candidateCount: number;
  pinnedCount: number;
  updatedAt: string;
};

export type ExplorationPage = {
  schemaVersion: JourneySchemaVersion;
  items: ExplorationSummary[];
  totalCount: number;
  nextCursor: string | null;
  hasMore: boolean;
};

export type TurnResponse = {
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
  outcome: JourneyRunSnapshot['outcome'] | null;
  degradedReason?: string | null;
  summary: string | null;
  board: JourneyBoard | null;
  proposal: JourneyProposal | null;
  clarification: JourneyRunSnapshot['clarification'];
  /** Preserved for additive grounding compatibility; presentation remains unchanged. */
  supportType?: JourneySupportType | null;
  unverifiedConditionsStatus?: UnverifiedConditionsStatus | null;
  unverifiedConditions?: string[] | null;
  error: JourneyRunSnapshot['error'];
};

export type ExplorationTurn = {
  turnId: string;
  query: string;
  createdAt: string;
  runId: string | null;
  response: TurnResponse;
};

export type ExplorationTurnPage = {
  schemaVersion: JourneySchemaVersion;
  items: ExplorationTurn[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type ConversationSnapshot = {
  schemaVersion: JourneySchemaVersion;
  explorationId: string;
  stateVersion: number;
  board: JourneyBoard | null;
  pinnedRefs: ResourceRef[];
  excludedRefs: ResourceRef[];
  unavailableRefs: ResourceRef[];
  latestRun: JourneyRunSnapshot | null;
  pendingProposal: JourneyProposal | null;
  updatedAt: string;
};
