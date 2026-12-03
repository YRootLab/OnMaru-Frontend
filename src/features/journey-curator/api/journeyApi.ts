import { apiRequest, getApiRootBaseUrl, type ApiRequestOptions, USE_MOCK } from '@/lib/api/client';
import type { BentoJourneyPlan } from '../types/journey.types';
import { JOURNEY_PLANS } from '../data/curatedJourneys';
import type { JourneyRunSnapshot, JourneySchemaVersion, JourneySseFrame } from './journeyContract';
import { parseJourneySseFrame } from '../reducers/journeySseParser';
import type { components } from '@/types/api.generated';

type RequestFn = <T>(path: string, options?: ApiRequestOptions) => Promise<T>;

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

export type ExplorationSnapshot = {
  schemaVersion: JourneySchemaVersion;
  id: string;
  stateVersion: number;
  board: BentoJourneyPlan | null;
  pendingProposal: null | {
    proposalId: string;
    kept: string[];
    added: string[];
    excluded: string[];
  };
  latestRun: JourneyRunSnapshot | null;
  execution: {
    dataMode: string;
    engine: 'LLM' | 'BASELINE';
    rankingVersion: string;
    datasetRevision: string;
  } | null;
};

export type StartJourneyInput = {
  query: string;
  idempotencyKey: string;
  regionCode?: string;
};

export type JourneyActionBody =
  | { type: 'PIN'; resourceRef: { type: string; id: string } }
  | { type: 'UNPIN'; resourceRef: { type: string; id: string } }
  | { type: 'EXCLUDE'; resourceRef: { type: string; id: string } }
  | { type: 'UNEXCLUDE'; resourceRef: { type: string; id: string } }
  | { type: 'APPLY_PROPOSAL'; proposalId: string }
  | { type: 'DISMISS_PROPOSAL'; proposalId: string };

export type ApplyActionInput = {
  explorationId: string;
  baseVersion: number;
  action: JourneyActionBody;
  commandId?: string;
  idempotencyKey: string;
};


export type JourneyEventSourceFactory = (url: string) => EventSource;

export function resolveJourneyEventsUrl(eventsUrl: string, apiRoot = getApiRootBaseUrl()): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(eventsUrl) || eventsUrl.startsWith('//') || !apiRoot) return eventsUrl;
  return `${apiRoot.replace(/\/+$/, '')}/${eventsUrl.replace(/^\/+/, '')}`;
}

export type JourneyRepository = {
  start(input: StartJourneyInput): Promise<RunAccepted>;
  submitTurn(input: {
    explorationId: string;
    query: string;
    baseVersion: number;
    clientTurnId: string;
    clarificationAnswer?: unknown;
    idempotencyKey: string;
  }): Promise<RunAccepted>;
  getExploration(explorationId: string): Promise<ExplorationSnapshot>;
  getRun(explorationId: string, runId: string): Promise<JourneyRunSnapshot>;
  getAcceptedSnapshots(accepted: RunAccepted): Promise<{ run: JourneyRunSnapshot; snapshot: ExplorationSnapshot }>;
  cancelRun(explorationId: string, runId: string): Promise<JourneyRunSnapshot>;

  applyAction(input: ApplyActionInput): Promise<ExplorationSnapshot>;




  subscribeToRunEvents(
    eventsUrl: string,
    onEvent: (frame: JourneySseFrame) => void,
    options?: { onError?: (error: unknown) => void; createEventSource?: JourneyEventSourceFactory },
  ): () => void;
};

export function createJourneyRepository(request: RequestFn = apiRequest): JourneyRepository {
  return {
    start(input) {
      return request<RunAccepted>('/explorations', {
        method: 'POST',
        body: {
          query: input.query,
          locale: 'ko-KR',
          ...(input.regionCode ? { regionCode: input.regionCode } : {}),
        },
        csrf: true,
        idempotencyKey: input.idempotencyKey,
      });
    },
    submitTurn(input) {
      return request<RunAccepted>(`/explorations/${input.explorationId}/turns`, {
        method: 'POST',
        body: {
          clientTurnId: input.clientTurnId,
          baseVersion: input.baseVersion,
          query: input.query,
          clarificationAnswer: input.clarificationAnswer,
        },
        csrf: true,
        idempotencyKey: input.idempotencyKey,
      });
    },
    getExploration(explorationId) {
      return request<ExplorationSnapshot>(`/explorations/${explorationId}`, {
        method: 'GET',
        cache: 'no-store',
      });
    },
    getRun(explorationId, runId) {
      return request<JourneyRunSnapshot>(`/explorations/${explorationId}/runs/${runId}`, {
        method: 'GET',
        cache: 'no-store',
      });
    },
    async getAcceptedSnapshots(accepted) {
      const [run, snapshot] = await Promise.all([
        request<JourneyRunSnapshot>(accepted.runUrl, { method: 'GET', cache: 'no-store', rootPath: true }),
        request<ExplorationSnapshot>(accepted.snapshotUrl, { method: 'GET', cache: 'no-store', rootPath: true }),
      ]);
      return { run, snapshot };
    },
    cancelRun(explorationId, runId) {
      return request<JourneyRunSnapshot>(`/explorations/${explorationId}/runs/${runId}/cancel`, {
        method: 'POST',
        body: {},
        csrf: true,
      });
    },
    applyAction(input) {
      return request<ExplorationSnapshot>(`/explorations/${input.explorationId}/actions`, {
        method: 'POST',
        body: {
          commandId: input.commandId,
          baseVersion: input.baseVersion,
          action: input.action,
        },
        csrf: true,
        idempotencyKey: input.idempotencyKey,
      });
    },
    subscribeToRunEvents(eventsUrl, onEvent, options) {
      const createEventSource = options?.createEventSource ?? ((u) => new EventSource(u, { withCredentials: true }));
      const source = createEventSource(resolveJourneyEventsUrl(eventsUrl));

      const eventNames = ['run.stage', 'run.item.started', 'run.item.completed', 'run.terminal', 'heartbeat', 'reset', 'auth_closed'] as const;
      const listeners = eventNames.map((eventName) => {
        const listener = (event: Event) => {
          const messageEvent = event as MessageEvent<string>;
          try {
            const frame = parseJourneySseFrame({ id: messageEvent.lastEventId, event: eventName, data: messageEvent.data });
            if (frame) onEvent(frame);
          } catch (err) {
            options?.onError?.(err);
          }
        };
        source.addEventListener(eventName, listener);
        return { eventName, listener };
      });

      const handleError = (event: Event) => options?.onError?.(event);
      source.addEventListener('error', handleError);

      return () => {
        listeners.forEach(({ eventName, listener }) => source.removeEventListener(eventName, listener));
        source.removeEventListener('error', handleError);
        source.close();
      };
    },
  };
}

const fixtureRun: JourneyRunSnapshot = {
  schemaVersion: '1.2',
  runId: '00000000-0000-4000-8000-000000000101',
  status: 'COMPLETED',
  engine: 'BASELINE',
  degradedReason: 'AI_SERVICE_UNAVAILABLE',
  stage: null,
  sequence: 1,
  outcome: 'INITIAL_BOARD',
  clarification: null,
  supportType: null,
  unverifiedConditionsStatus: 'REPORTED',
  unverifiedConditions: [],
  retryAfterMs: 0,
  createdAt: '2026-09-14T00:00:00.000Z',
  startedAt: '2026-09-14T00:00:01.000Z',
  deadlineAt: '2026-09-14T00:00:20.000Z',
  error: null,
};

export const fixtureJourneyRepository: JourneyRepository = {
  async start() {
    return {
      schemaVersion: '1.2',
      explorationId: 'fixture-exploration',
      runId: fixtureRun.runId,
      stateVersion: 1,
      runUrl: '/explorations/fixture-exploration/runs/00000000-0000-4000-8000-000000000101',
      eventsUrl: '/explorations/fixture-exploration/runs/00000000-0000-4000-8000-000000000101/events',
      snapshotUrl: '/explorations/fixture-exploration',
    };
  },
  async submitTurn(input) {
    return this.start({ query: input.query, idempotencyKey: input.idempotencyKey });
  },
  async getExploration() {
    return {
      schemaVersion: '1.2',
      id: 'fixture-exploration',
      stateVersion: 1,
      board: JOURNEY_PLANS.quiet,
      pendingProposal: null,
      latestRun: fixtureRun,
      execution: {
        dataMode: 'fixture',
        engine: 'BASELINE',
        rankingVersion: 'fixture',
        datasetRevision: 'local',
      },
    };
  },
  async getRun() {
    return fixtureRun;
  },
  async getAcceptedSnapshots() {
    return { run: fixtureRun, snapshot: await this.getExploration('fixture-exploration') };
  },
  async cancelRun() {
    return { ...fixtureRun, status: 'CANCELLED', outcome: null };
  },
  async applyAction() {
    return this.getExploration('fixture-exploration');
  },
  subscribeToRunEvents(_eventsUrl, onEvent) {
    const timer = setTimeout(() => {
      onEvent({
        id: '1',
        event: 'run.terminal',
        data: {
          schemaVersion: '1.2',
          runId: '00000000-0000-4000-8000-000000000101',
          sequence: 1,
          status: 'COMPLETED',
          outcome: 'INITIAL_BOARD',
        },
      });
    }, 100);
    return () => clearTimeout(timer);
  },
};

export const defaultJourneyRepository = USE_MOCK ? fixtureJourneyRepository : createJourneyRepository();
