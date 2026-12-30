import type { components } from '@/types/api.generated';

export type JourneySchemaVersion = '1.2' | '1.3' | '1.4';

export type JourneyRunStatus = 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
export type JourneyRunStage =
  | 'INTERPRETING'
  | 'RETRIEVING'
  | 'SELECTING_EVIDENCE'
  | 'GENERATING'
  | 'VALIDATING'
  | 'PERSISTING';
export type JourneyRunEngine = 'LLM' | 'BASELINE';
export type JourneyDegradedReason =
  | 'AI_QUOTA_EXCEEDED'
  | 'AI_TIMEOUT'
  | 'AI_INVALID_RESPONSE'
  | 'AI_SERVICE_UNAVAILABLE'
  | 'SAFETY_BLOCKED';
export type JourneyRunOutcome = 'INITIAL_BOARD' | 'PROPOSAL' | 'CLARIFICATION_REQUIRED' | 'NO_RESULTS';

/** Persisted, validated planner conditions shown only on completed successful proposals. */
export type JourneyNeedState = components['schemas']['NeedState'];

/** Additive grounding metadata from the AI/BE wire contract. */
export type JourneySupportType =
  | 'CANONICAL_VALUE'
  | 'HISTORICAL_FACT'
  | 'VERIFIED_RELATION'
  | 'CONDITIONAL_PREFERENCE'
  | 'INTERPRETATION';

export type UnverifiedConditionsStatus = 'NOT_REPORTED' | 'REPORTED';

export type JourneyClarification = {
  id: string;
  reason: 'REGION_MISSING' | 'REGION_AMBIGUOUS' | 'UNSUPPORTED_CONDITION' | 'AMBIGUOUS_TARGET' | 'CONFLICTING_CONDITIONS' | 'UNSUPPORTED_SCOPE' | 'SEMANTIC_LOSS';
  question: string;
  choices: Array<{ id: string; label: string; regionCode: string | null }>;
  allowFreeText: boolean;
  slot?: string;
  preface?: string | null;
  options?: Array<{ id: string; label: string }>;
  allowSkip?: boolean;
  round?: number;
  maxRounds?: number;
};

export type JourneyRunSnapshot = {
  schemaVersion: JourneySchemaVersion;
  runId: string;
  status: JourneyRunStatus;
  engine: JourneyRunEngine;
  degradedReason: JourneyDegradedReason | null;
  stage: JourneyRunStage | null;
  sequence: number | null;
  outcome: JourneyRunOutcome | null;
  clarification: JourneyClarification | null;
  /** Omitted/null is the legacy payload; the UI intentionally does not render it yet. */
  supportType?: JourneySupportType | null;
  unverifiedConditionsStatus?: UnverifiedConditionsStatus | null;
  unverifiedConditions?: string[] | null;
  retryAfterMs: number;
  createdAt: string;
  startedAt: string | null;
  deadlineAt: string;
  error: { code: string; requestId: string } | null;
  /** 서버가 내려주는 현재-origin SSE 주소. QUEUED/RUNNING일 때만 값이 있다. */
  eventsUrl?: string | null;
};

export type JourneyStageFrame = {
  id: string;
  event: 'run.stage';
  data: {
    schemaVersion: JourneySchemaVersion;
    runId: string;
    sequence: number;
    status: 'QUEUED' | 'RUNNING';
    stage: JourneyRunStage;
  };
};

export type JourneyTerminalFrame = {
  id: string;
  event: 'run.terminal';
  data: {
    schemaVersion: JourneySchemaVersion;
    runId: string;
    sequence: number;
    status: 'COMPLETED' | 'FAILED' | 'CANCELLED';
    outcome: JourneyRunOutcome | null;
    errorCode?: string;
    retryAfterMs?: number;
  };
};

export type JourneyHeartbeatFrame = {
  id: string;
  event: 'heartbeat';
  data: {
    schemaVersion: JourneySchemaVersion;
    runId: string;
    sequence: number;
  };
};

export type JourneyResetFrame = {
  event: 'reset';
  data: {
    schemaVersion: JourneySchemaVersion;
    runId: string;
  };
};

export type JourneyAuthClosedFrame = {
  event: 'auth_closed';
  data: 0;
};

export type JourneyItemStartedFrame = {
  id: string;
  event: 'run.item.started';
  data: {
    schemaVersion: JourneySchemaVersion;
    runId: string;
    sequence: number;
    itemId: string;
  };
};

export type JourneyItemCompletedFrame = {
  id: string;
  event: 'run.item.completed';
  data: {
    schemaVersion: JourneySchemaVersion;
    runId: string;
    sequence: number;
    itemId: string;
    status: 'DONE' | 'SKIPPED';
    detail: { count?: number | null };
  };
};

export type JourneySseFrame =
  | JourneyStageFrame
  | JourneyItemStartedFrame
  | JourneyItemCompletedFrame
  | JourneyTerminalFrame
  | JourneyHeartbeatFrame
  | JourneyResetFrame
  | JourneyAuthClosedFrame;

export type RunAccepted = {
  schemaVersion: JourneySchemaVersion;
  explorationId: string;
  runId: string;
  stateVersion: number;
  runUrl: string;
  eventsUrl: string;
  snapshotUrl: string;
  credit?: components['schemas']['CreditProjection'] | null;
};
