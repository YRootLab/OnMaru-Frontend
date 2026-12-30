// @vitest-environment jsdom
import { renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'vitest';
import type { components } from '@/types/api.generated';
import type { ExplorationTurn } from './domain/conversation';
import { createConversationHttpRepository } from './infrastructure/conversationHttpRepository';
import { resetConversationCache, useJourneyConversation } from './presentation/hooks/useJourneyConversation';

it('passes the backend polling needState through the HTTP repository to its proposal turn', async () => {
  resetConversationCache();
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
      eventsUrl: null,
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
