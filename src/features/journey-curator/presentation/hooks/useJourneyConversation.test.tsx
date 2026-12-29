// @vitest-environment jsdom
import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import type { ConversationRepository } from '../../application/conversationRepository';
import type { RunAccepted } from '../../api/journeyApi';
import type { ConversationSnapshot } from '../../domain/conversation';
import type { ExplorationTurn } from '../../domain/conversation';
import type { JourneyRunSnapshot } from '../../api/journeyContract';
import { useJourneyConversation, resetConversationCache } from './useJourneyConversation';
import { createConversationHttpRepository } from '../../infrastructure/conversationHttpRepository';
import type { components } from '@/types/api.generated';

const snapshot: ConversationSnapshot = {
  schemaVersion: '1.3',
  explorationId: 'existing-exploration',
  stateVersion: 1,
  board: null,
  pinnedRefs: [],
  excludedRefs: [],
  unavailableRefs: [],
  latestRun: null,
  pendingProposal: null,
  updatedAt: '2026-11-23T00:00:00.000Z',
};

function createRepository(overrides: Partial<ConversationRepository> = {}): ConversationRepository {
  return {
    listExplorations: vi.fn().mockResolvedValue({ schemaVersion: '1.3', items: [], totalCount: 0, nextCursor: null, hasMore: false }),
    getExploration: vi.fn().mockResolvedValue(snapshot),
    listTurns: vi.fn().mockResolvedValue({ schemaVersion: '1.3', items: [], nextCursor: null, hasMore: false }),
    createExploration: vi.fn(),
    createTurn: vi.fn(),
    getAcceptedSnapshots: vi.fn(),
    subscribeToRunEvents: vi.fn(() => vi.fn()),
    cancelRun: vi.fn(),
    deleteExploration: vi.fn(),
    ...overrides,
  };
}

describe('useJourneyConversation', () => {
  beforeEach(() => resetConversationCache());

  it('closes the previous run stream before loading a different conversation', async () => {
    const activeRun: JourneyRunSnapshot = {
      schemaVersion: '1.3', runId: 'run-first', status: 'RUNNING', engine: 'LLM', degradedReason: null,
      stage: 'SELECTING_EVIDENCE' as JourneyRunSnapshot['stage'], sequence: 1, outcome: null, clarification: null, retryAfterMs: 0,
      createdAt: '2026-11-23T00:00:00.000Z', startedAt: '2026-11-23T00:00:01.000Z',
      deadlineAt: '2026-11-23T00:01:00.000Z', error: null,
      eventsUrl: '/api/v1/explorations/first/runs/run-first/events',
    };
    const closeStream = vi.fn();
    const subscribeToRunEvents = vi.fn(() => closeStream);
    const repository = createRepository({
      getExploration: vi.fn(async (id: string) => ({
        ...snapshot,
        explorationId: id,
        latestRun: id === 'first' ? activeRun : null,
      })),
      getAcceptedSnapshots: vi.fn().mockResolvedValue({ run: activeRun, snapshot: { ...snapshot, latestRun: activeRun } }),
      subscribeToRunEvents,
    });
    const { result } = renderHook(() => useJourneyConversation('first', repository));

    await waitFor(() => expect(subscribeToRunEvents).toHaveBeenCalledTimes(1));
    await act(async () => result.current.loadConversation('second'));

    expect(closeStream).toHaveBeenCalledTimes(1);
    expect(repository.getExploration).toHaveBeenCalledWith('second');
    expect(subscribeToRunEvents).toHaveBeenCalledTimes(1);
  });

  it('does not resume a run when an in-flight conversation load resolves after unmount', async () => {
    let resolveExploration: ((value: ConversationSnapshot) => void) | undefined;
    const activeRun: JourneyRunSnapshot = {
      schemaVersion: '1.3', runId: 'run-late', status: 'RUNNING', engine: 'LLM', degradedReason: null,
      stage: 'SELECTING_EVIDENCE' as JourneyRunSnapshot['stage'], sequence: 1, outcome: null, clarification: null, retryAfterMs: 0,
      createdAt: '2026-11-23T00:00:00.000Z', startedAt: '2026-11-23T00:00:01.000Z',
      deadlineAt: '2026-11-23T00:01:00.000Z', error: null,
      eventsUrl: '/api/v1/explorations/slow/runs/run-late/events',
    };
    const subscribeToRunEvents = vi.fn(() => vi.fn());
    const repository = createRepository({
      getExploration: vi.fn(() => new Promise<ConversationSnapshot>((resolve) => { resolveExploration = resolve; })),
      subscribeToRunEvents,
    });
    const { unmount } = renderHook(() => useJourneyConversation('slow', repository));

    await waitFor(() => expect(resolveExploration).toBeDefined());
    unmount();
    await act(async () => {
      resolveExploration?.({ ...snapshot, explorationId: 'slow', latestRun: activeRun });
      await Promise.resolve();
    });

    expect(subscribeToRunEvents).not.toHaveBeenCalled();
  });

  it('resubscribes an active run with the snapshot eventsUrl after reload', async () => {
    const activeRun: JourneyRunSnapshot = {
      schemaVersion: '1.3', runId: 'run-active', status: 'RUNNING', engine: 'LLM', degradedReason: null,
      stage: 'SELECTING_EVIDENCE' as JourneyRunSnapshot['stage'], sequence: 2, outcome: null, clarification: null, retryAfterMs: 0,
      createdAt: '2026-11-23T00:00:00.000Z', startedAt: '2026-11-23T00:00:01.000Z',
      deadlineAt: '2026-11-23T00:01:00.000Z', error: null,
      eventsUrl: '/api/v1/explorations/existing-exploration/runs/run-active/events',
    };
    const active = { ...snapshot, latestRun: activeRun };
    const subscribeToRunEvents = vi.fn(() => vi.fn());
    const repository = createRepository({
      getExploration: vi.fn().mockResolvedValue(active),
      getAcceptedSnapshots: vi.fn().mockResolvedValue({ run: activeRun, snapshot: active }),
      subscribeToRunEvents,
    });
    renderHook(() => useJourneyConversation('existing-exploration', repository));

    await waitFor(() => expect(subscribeToRunEvents).toHaveBeenCalledWith(
      activeRun.eventsUrl, expect.any(Function), expect.any(Function),
    ));
    expect(repository.getAcceptedSnapshots).toHaveBeenCalledWith(expect.objectContaining({
      runUrl: '/api/v1/explorations/existing-exploration/runs/run-active',
      snapshotUrl: '/api/v1/explorations/existing-exploration',
    }));
  });

  it('attaches completed polling needState only to its matching proposal turn', async () => {
    const latestRun: JourneyRunSnapshot = {
      schemaVersion: '1.3', runId: 'run-need-state', status: 'COMPLETED', engine: 'LLM', degradedReason: null,
      stage: null, sequence: 4, outcome: 'PROPOSAL', clarification: null, retryAfterMs: 0,
      createdAt: '2026-11-23T00:00:00.000Z', startedAt: '2026-11-23T00:00:01.000Z',
      deadlineAt: '2026-11-23T00:01:00.000Z', error: null,
    };
    const turn: ExplorationTurn = {
      turnId: 'turn-need-state', query: '서울 한옥', createdAt: latestRun.createdAt, runId: latestRun.runId,
      response: { status: 'COMPLETED', outcome: 'PROPOSAL', summary: '완료', board: null, proposal: null, clarification: null, error: null },
    };
    const repository = createRepository({
      getExploration: vi.fn().mockResolvedValue({
        ...snapshot,
        latestRun,
        needState: { where: ['kr-11'], what: ['concept:hanok'] },
      }),
      listTurns: vi.fn().mockResolvedValue({
        schemaVersion: '1.3', items: [turn], nextCursor: null, hasMore: false,
      }),
    });
    const { result } = renderHook(() => useJourneyConversation('existing-exploration', repository));

    await waitFor(() => expect(result.current.turns[0]?.response.needState).toEqual({
      where: ['kr-11'], what: ['concept:hanok'],
    }));
  });

  it('passes the backend polling needState through the HTTP repository to its proposal turn', async () => {
    const needState = { where: ['kr-11'], what: ['concept:hanok'] } satisfies components['schemas']['NeedState'];
    const pollResponse = {
      schemaVersion: '1.3',
      explorationId: 'existing-exploration',
      stateVersion: 2,
      board: null,
      pinnedRefs: [],
      excludedRefs: [],
      unavailableRefs: [],
      execution: { dataMode: 'LIVE', engine: 'LLM', rankingVersion: 'v1', datasetRevision: 'r1' },
      latestRun: {
        schemaVersion: '1.3', runId: 'run-need-state', status: 'COMPLETED', engine: 'LLM', degradedReason: null,
        stage: null, sequence: 4, outcome: 'PROPOSAL', clarification: null, retryAfterMs: 0,
        createdAt: '2026-11-23T00:00:00.000Z', startedAt: '2026-11-23T00:00:01.000Z',
        deadlineAt: '2026-11-23T00:01:00.000Z', error: null,
      },
      needState,
      credit: null,
      pendingProposal: null,
      recentHistory: [],
      updatedAt: '2026-11-23T00:00:00.000Z',
    } satisfies components['schemas']['ExplorationSnapshot'];
    const responseTurn: ExplorationTurn = {
      turnId: 'turn-need-state', query: '서울 한옥', createdAt: '2026-11-23T00:00:00.000Z', runId: 'run-need-state',
      response: { status: 'COMPLETED', outcome: 'PROPOSAL', summary: '완료', board: null, proposal: null, clarification: null, error: null },
    };
    const requests: string[] = [];
    const request = async (path: string) => {
      requests.push(path);
      if (path.endsWith('/turns')) {
        return { schemaVersion: '1.3', items: [responseTurn], nextCursor: null, hasMore: false };
      }
      return pollResponse;
    };
    const repository = createConversationHttpRepository(request as never);
    const { result } = renderHook(() => useJourneyConversation('existing-exploration', repository));

    await waitFor(() => expect(result.current.turns[0]?.response.needState).toEqual(needState));

    expect(requests).toEqual([
      '/explorations',
      '/explorations/existing-exploration',
      '/explorations/existing-exploration/turns',
    ]);
  });

  it('shows the load error when the initial turn page request fails', async () => {
    const repository = createRepository({
      listTurns: vi.fn().mockRejectedValue(new Error('turns unavailable')),
    });
    const { result } = renderHook(() => useJourneyConversation('existing-exploration', repository));

    await waitFor(() => expect(result.current.error).toBeTruthy());

    expect(result.current.turns).toEqual([]);
  });

  it('invalidates a pending create request when another exploration starts loading', async () => {
    let resolveCreate: ((value: RunAccepted) => void) | undefined;
    const repository = createRepository({
      createExploration: vi.fn(() => new Promise<RunAccepted>((resolve) => { resolveCreate = resolve; })),
    });
    const { result } = renderHook(() => useJourneyConversation(null, repository));

    let pendingCreate: Promise<string | null>;
    act(() => {
      pendingCreate = result.current.startConversation('새 여정');
      void result.current.loadConversation('existing-exploration');
    });

    await waitFor(() => expect(repository.getExploration).toHaveBeenCalledWith('existing-exploration'));
    resolveCreate?.({
      schemaVersion: '1.3',
      explorationId: 'new-exploration',
      runId: 'new-run',
      stateVersion: 1,
      runUrl: '/runs/new-run',
      eventsUrl: '/events/new-run',
      snapshotUrl: '/explorations/new-exploration',
    });

    await expect(pendingCreate!).resolves.toBeNull();
    expect(repository.getAcceptedSnapshots).not.toHaveBeenCalled();
  });
});
