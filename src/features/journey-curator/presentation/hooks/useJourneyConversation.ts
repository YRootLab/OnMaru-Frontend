'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type { ConversationRepository } from '../../application/conversationRepository';
import type {
  ConversationSnapshot,
  ExplorationSummary,
  ExplorationTurn,
} from '../../domain/conversation';
import {
  composeClarificationFollowUpQuery,
  normalizeClarificationAnswer,
  type ClarificationAnswerDraft,
} from '../../domain/journeyConversation';
import { getIntakeErrorCopy } from '../../domain/journeyStepCopy';
import {
  applyHeartbeat,
  applyItemFrame,
  applyStageFrame,
  createProgress,
  finishProgress,
  markReconnecting,
  mergeRecovered,
  progressFromRun,
  toggleCollapsed,
  type JourneyProgress,
} from '../../domain/journeyProgress';
import { conversationHttpRepository } from '../../infrastructure/conversationHttpRepository';
import type { RunAccepted } from '../../api/journeyApi';
import type { JourneyRunSnapshot, JourneySseFrame } from '../../api/journeyContract';
import { generateUUID } from '@/lib/uuid';

const createUuid = generateUUID;

/** 스트림 오류 후 이 시간 안에 프레임이 다시 오지 않으면 스냅샷으로 진행 상태를 다시 맞춘다. */
const RECONNECT_FALLBACK_MS = 5_000;

function extractErrorMeta(err: unknown): { code: string | null; retryAfterSeconds: number | null } {
  if (typeof err !== 'object' || err === null) {
    return { code: null, retryAfterSeconds: null };
  }
  const record = err as { code?: unknown; status?: unknown; headers?: Record<string, unknown> };
  const code =
    typeof record.code === 'string' && record.code.trim()
      ? record.code.trim()
      : record.status === 401
        ? 'AUTH_REQUIRED'
        : record.status === 429
          ? 'RATE_LIMITED'
          : null;
  const rawRetryAfter = record.headers?.['retry-after'];
  const detailsMs = (record as { details?: { retryAfterMs?: unknown } }).details?.retryAfterMs;
  const parsedRetry = typeof rawRetryAfter === 'string' || typeof rawRetryAfter === 'number'
    ? Number(rawRetryAfter)
    : typeof detailsMs === 'number' ? detailsMs / 1000 : NaN;
  return {
    code,
    retryAfterSeconds: Number.isFinite(parsedRetry) && parsedRetry > 0 ? parsedRetry : null,
  };
}

function isActiveRun(run: JourneyRunSnapshot | null): boolean {
  return run?.status === 'QUEUED' || run?.status === 'RUNNING';
}

/** 다시 불러온 대화에서 진행 상태를 정한다. 같은 실행이 끝났다면 완료된 기록을 유지한다. */
function resolveLoadedProgress(current: JourneyProgress | null, run: JourneyRunSnapshot | null): JourneyProgress | null {
  if (run && isActiveRun(run)) return progressFromRun(run, Date.now());
  if (current?.finished && run && current.runId === run.runId) return current;
  return null;
}


type CachedConversation = { snapshot: any; turns: any[]; olderCursor: any; hasOlderTurns: boolean };
/** 세션 동안 연 대화를 기억하는 메모리 캐시(최근 20개). 새로고침하면 비워진다. */
const conversationCache = new Map<string, CachedConversation>();
let conversationCacheGeneration = 0;
/** 테스트·로그아웃용 초기화. */
export function resetConversationCache() {
  conversationCacheGeneration += 1;
  conversationCache.clear();
}

export function invalidateConversationCache(explorationId: string) {
  conversationCache.delete(explorationId);
}

function rememberConversation(explorationId: string, value: CachedConversation) {
  conversationCache.delete(explorationId);
  conversationCache.set(explorationId, value);
  while (conversationCache.size > 20) conversationCache.delete(conversationCache.keys().next().value as string);
}

export type JourneyConversationState = {
  explorations: ExplorationSummary[];
  activeExplorationId: string | null;
  snapshot: ConversationSnapshot | null;
  turns: ExplorationTurn[];
  progress: JourneyProgress | null;
  pendingQuery: string | null;
  loading: boolean;
  loadingOlder: boolean;
  olderCursor: string | null;
  hasOlderTurns: boolean;
  error: string | null;
};

export function useJourneyConversation(
  activeExplorationId: string | null,
  repository: ConversationRepository = conversationHttpRepository,
  historyEnabled = true,
) {
  const [historyFailed, setHistoryFailed] = useState(false);
  const [state, setState] = useState<JourneyConversationState>({
    explorations: [],
    activeExplorationId,
    snapshot: null,
    turns: [],
    progress: null,
    pendingQuery: null,
    loading: true,
    loadingOlder: false,
    olderCursor: null,
    hasOlderTurns: false,
    error: null,
  });
  const unsubscribeRef = useRef<(() => void) | null>(null);
  const loadVersionRef = useRef(0);
  const activeIdRef = useRef<string | null>(null);
  const acceptedRef = useRef<RunAccepted | null>(null);
  const latestSequenceRef = useRef(0);
  const recoveringRunIdsRef = useRef(new Set<string>());
  const resumeRunRef = useRef<((accepted: RunAccepted) => Promise<void>) | null>(null);
  const selectionVersionRef = useRef(0);
  const explorationsRef = useRef<ExplorationSummary[]>([]);
  const requestInFlightRef = useRef(false);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelReconnectFallback = useCallback(() => {
    if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    reconnectTimerRef.current = null;
  }, []);

  const closeStream = useCallback(() => {
    cancelReconnectFallback();
    unsubscribeRef.current?.();
    unsubscribeRef.current = null;
  }, [cancelReconnectFallback]);

  const refreshSidebar = useCallback(async () => {
    const page = await repository.listExplorations({ limit: 20 });
    setHistoryFailed(false);
    explorationsRef.current = page.items;
    setState((current) => ({ ...current, explorations: page.items }));
  }, [repository]);

  const loadConversation = useCallback(async (explorationId: string, options?: { preserveTurns?: boolean }) => {
    const version = ++loadVersionRef.current;
    const cacheGeneration = conversationCacheGeneration;
    const sameExploration = activeIdRef.current === explorationId;
    if (activeIdRef.current !== explorationId) {
      selectionVersionRef.current += 1;
      closeStream();
      acceptedRef.current = null;
    }
    activeIdRef.current = explorationId;
    // 한 번 연 대화는 메모리 캐시로 즉시 보여 주고, 서버 갱신은 뒤에서 조용히 맞춘다.
    const cached = options?.preserveTurns ? undefined : conversationCache.get(explorationId);
    setState((current) => ({
      ...current,
      activeExplorationId: explorationId,
      ...(!sameExploration ? { progress: null, pendingQuery: null } : {}),
      ...(cached
        ? { snapshot: cached.snapshot, turns: cached.turns, olderCursor: cached.olderCursor, hasOlderTurns: cached.hasOlderTurns, loading: false }
        : { loading: !options?.preserveTurns }),
      loadingOlder: false,
      error: null,
    }));

    try {
      const snapshotPromise = repository.getExploration(explorationId);
      const turnPagePromise = repository.listTurns({ explorationId, limit: 20 });

      const [snapshot, turnPage] = await Promise.all([snapshotPromise, turnPagePromise]);
      if (version !== loadVersionRef.current || activeIdRef.current !== explorationId) return;

      latestSequenceRef.current = snapshot.latestRun?.sequence ?? 0;

      let turns = [...turnPage.items].reverse();
      const latestRun = snapshot.latestRun;
      if (
        latestRun?.status === 'COMPLETED' &&
        latestRun.outcome === 'CLARIFICATION_REQUIRED' &&
        latestRun.clarification
      ) {
        turns = turns.map((turn, index) => {
          const matchesLatestRun = turn.runId ? turn.runId === latestRun.runId : index === turns.length - 1;
          if (matchesLatestRun && turn.response.outcome === 'CLARIFICATION_REQUIRED' && !turn.response.clarification) {
            return { ...turn, response: { ...turn.response, clarification: latestRun.clarification } };
          }
          return turn;
        });
      }
      if (
        snapshot.needState &&
        latestRun?.status === 'COMPLETED' &&
        latestRun.engine === 'LLM' &&
        latestRun.degradedReason === null &&
        latestRun.outcome === 'PROPOSAL'
      ) {
        turns = turns.map((turn) => turn.runId === latestRun.runId && turn.response.status === 'COMPLETED' && turn.response.outcome === 'PROPOSAL'
          ? { ...turn, response: { ...turn.response, needState: snapshot.needState } }
          : turn);
      }
      if (turns.length === 0 && !isActiveRun(snapshot.latestRun)) {
        // 보드가 없는 되묻기(REGION_MISSING 등) 대화는 서버가 턴을 저장하지 않아 빈 화면이 된다.
        // 사이드바 요약의 마지막 질문과 스냅샷의 되묻기 정보로 최소 1턴을 합성해 항상 내용을 보여준다.
        // 단, 실행 중(QUEUED/RUNNING)인 대화는 진행 UI가 담당하므로 합성하지 않는다.
        const recentQueries = (snapshot as { recentHistory?: Array<{ query?: string }> }).recentHistory;
        const queryFromHistory = recentQueries?.find((h) => h?.query)?.query;
        const previewQuery = explorationsRef.current.find((e) => e.explorationId === explorationId)?.lastUserQueryPreview;
        const initialQuery = queryFromHistory || snapshot.board?.querySummary || previewQuery || '추천 여행 일정';
        turns = [
          {
            turnId: snapshot.latestRun?.runId ?? `init-${snapshot.explorationId}`,
            query: initialQuery,
            createdAt: snapshot.updatedAt,
            runId: snapshot.latestRun?.runId ?? null,
            response: {
              status: (snapshot.latestRun?.status as any) ?? 'COMPLETED',
              outcome: snapshot.latestRun?.outcome ?? (snapshot.board ? 'INITIAL_BOARD' : 'CLARIFICATION_REQUIRED'),
              summary: snapshot.board?.querySummary || `${initialQuery}에 어울리는 추천 여정 코스예요.`,
              board: snapshot.board,
              proposal: snapshot.pendingProposal,
              clarification: snapshot.latestRun?.clarification ?? null,
              supportType: snapshot.latestRun?.supportType,
              unverifiedConditionsStatus: snapshot.latestRun?.unverifiedConditionsStatus,
              unverifiedConditions: snapshot.latestRun?.unverifiedConditions,
              needState: snapshot.needState ?? null,
              error: snapshot.latestRun?.error ?? null,
            },
          },
        ];
      }

      if (cacheGeneration === conversationCacheGeneration && !isActiveRun(snapshot.latestRun)) {
        rememberConversation(explorationId, { snapshot, turns, olderCursor: turnPage.nextCursor, hasOlderTurns: turnPage.hasMore });
      } else {
        conversationCache.delete(explorationId);
      }
      const preserveInFlight = requestInFlightRef.current && activeIdRef.current === explorationId;
      setState((current) => ({
        ...current,
        activeExplorationId: explorationId,
        snapshot,
        turns,
        progress: preserveInFlight ? current.progress : resolveLoadedProgress(current.progress, snapshot.latestRun),
        pendingQuery: preserveInFlight ? current.pendingQuery : null,
        loading: preserveInFlight,
        loadingOlder: current.loadingOlder,
        olderCursor: current.loadingOlder ? current.olderCursor : turnPage.nextCursor,
        hasOlderTurns: current.loadingOlder ? current.hasOlderTurns : turnPage.hasMore,
      }));

      // 새로고침·기존 대화 재진입: 실행 중인 run은 서버가 준 eventsUrl로 다시 구독한다.
      const activeRun = snapshot.latestRun;
      if (isActiveRun(activeRun) && activeRun?.eventsUrl && !unsubscribeRef.current) {
        const base = `/api/v1/explorations/${encodeURIComponent(explorationId)}`;
        const resumed: RunAccepted = {
          schemaVersion: activeRun.schemaVersion,
          explorationId,
          runId: activeRun.runId,
          stateVersion: 0,
          runUrl: `${base}/runs/${encodeURIComponent(activeRun.runId)}`,
          eventsUrl: activeRun.eventsUrl,
          snapshotUrl: base,
        };
        acceptedRef.current = resumed;
        void resumeRunRef.current?.(resumed);
      }
    } catch {
      if (version !== loadVersionRef.current) return;
      if (cached) return; // 캐시로 이미 보여 주고 있으면 갱신 실패를 오류로 띄우지 않는다.
      setState((current) => ({ ...current, loading: false, error: '대화를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.' }));
    }
  }, [closeStream, repository]);

  const recoverAcceptedRun = useCallback(async (accepted: RunAccepted) => {
    if (recoveringRunIdsRef.current.has(accepted.runId)) return;
    recoveringRunIdsRef.current.add(accepted.runId);
    closeStream();

    try {
      const { run, snapshot } = await repository.getAcceptedSnapshots(accepted);
      if (activeIdRef.current !== accepted.explorationId) return;

      latestSequenceRef.current = run.sequence ?? latestSequenceRef.current;
      setState((current) => ({
        ...current,
        snapshot,
        progress: mergeRecovered(current.progress, progressFromRun(run, Date.now())),
      }));

      if (!isActiveRun(run)) {
        await loadConversation(accepted.explorationId, { preserveTurns: true });
        await refreshSidebar();
        return;
      }

      // reset 이후에는 최신 snapshot의 eventsUrl을 우선한다.
      const eventsUrl = run.eventsUrl || accepted.eventsUrl;
      unsubscribeRef.current = repository.subscribeToRunEvents(
        eventsUrl,
        (frame: JourneySseFrame) => {
          if (activeIdRef.current !== accepted.explorationId) return;
          cancelReconnectFallback();
          if (frame.event === 'heartbeat') {
            setState((current) => (current.progress
              ? { ...current, progress: applyHeartbeat(current.progress, frame.data, Date.now()) }
              : current));
            return;
          }
          if (frame.event === 'run.terminal') {
            const terminal = frame.data;
            setState((current) => (current.progress?.runId === terminal.runId
              ? {
                  ...current,
                  progress: finishProgress(current.progress, {
                    status: terminal.status,
                    outcome: terminal.outcome,
                    errorCode: terminal.errorCode ?? null,
                    retryAfterMs: terminal.retryAfterMs ?? 0,
                    engine: null,
                  }),
                }
              : current));
            void recoverAcceptedRun(accepted);
            return;
          }
          if (frame.event === 'reset') {
            void recoverAcceptedRun(accepted);
            return;
          }
          if (frame.event === 'auth_closed') {
            closeStream();
            setState((current) => ({ ...current, error: '로그인이 필요해요.' }));
            return;
          }
          if (frame.data.sequence <= latestSequenceRef.current) return;
          latestSequenceRef.current = frame.data.sequence;
          if (frame.event === 'run.stage') {
            const now = Date.now();
            setState((current) => ({
              ...current,
              progress: applyStageFrame(current.progress ?? createProgress({ runId: frame.data.runId, now }), frame.data, now),
            }));
          }
          if (frame.event === 'run.item.started' || frame.event === 'run.item.completed') {
            const now = Date.now();
            const item = frame.data;
            const update = frame.event === 'run.item.started'
              ? { kind: 'started' as const }
              : { kind: 'completed' as const, status: frame.data.status, count: frame.data.detail?.count ?? null };
            setState((current) => ({
              ...current,
              progress: applyItemFrame(
                current.progress ?? createProgress({ runId: item.runId, now }),
                { runId: item.runId, sequence: item.sequence, itemId: item.itemId, ...update },
                now,
              ),
            }));
          }
        },
        () => {
          // EventSource가 스스로 재연결한다. 일정 시간 안에 프레임이 돌아오지 않으면 스냅샷으로 맞춘다.
          if (activeIdRef.current !== accepted.explorationId) return;
          setState((current) => (current.progress ? { ...current, progress: markReconnecting(current.progress, true) } : current));
          cancelReconnectFallback();
          reconnectTimerRef.current = setTimeout(() => {
            reconnectTimerRef.current = null;
            void recoverAcceptedRun(accepted);
          }, RECONNECT_FALLBACK_MS);
        },
      );
    } catch {
      if (activeIdRef.current === accepted.explorationId) {
        setState((current) => ({ ...current, error: '여정 상태를 복구하지 못했어요. 잠시 후 다시 시도해 주세요.' }));
      }
    } finally {
      recoveringRunIdsRef.current.delete(accepted.runId);
    }
  }, [cancelReconnectFallback, closeStream, loadConversation, refreshSidebar, repository]);

  resumeRunRef.current = recoverAcceptedRun;

  const beginRun = useCallback(async (accepted: RunAccepted) => {
    acceptedRef.current = accepted;
    if (activeIdRef.current !== accepted.explorationId) selectionVersionRef.current += 1;
    activeIdRef.current = accepted.explorationId;
    setState((current) => ({ ...current, activeExplorationId: accepted.explorationId }));
    await recoverAcceptedRun(accepted);
  }, [recoverAcceptedRun]);

  const startConversation = useCallback(async (query: string): Promise<string | null> => {
    const trimmed = query.trim();
    if (!trimmed || requestInFlightRef.current) return null;
    const selectionVersion = selectionVersionRef.current;
    requestInFlightRef.current = true;
    setState((current) => ({ ...current, pendingQuery: trimmed, progress: null, error: null }));
    try {
      const accepted = await repository.createExploration({ query: trimmed, idempotencyKey: createUuid() });
      if (selectionVersion !== selectionVersionRef.current) return null;
      await beginRun(accepted);
      return accepted.explorationId;
    } catch (err) {
      if (selectionVersion === selectionVersionRef.current) {
        const { code, retryAfterSeconds } = extractErrorMeta(err);
        const errorMessage = getIntakeErrorCopy(code, '여정을 시작하지 못했어요. 잠시 후 다시 시도해 주세요.', retryAfterSeconds);
        setState((current) => ({ ...current, pendingQuery: null, error: errorMessage }));
      }
      return null;
    } finally {
      requestInFlightRef.current = false;
    }
  }, [beginRun, repository]);

  const sendTurn = useCallback(async (query: string, clarificationAnswer?: ClarificationAnswerDraft) => {
    const trimmed = query.trim();
    const snapshot = state.snapshot;
    if (!trimmed || !snapshot || isActiveRun(snapshot.latestRun) || requestInFlightRef.current) return;
    const effectiveQuery = composeClarificationFollowUpQuery({
      query: trimmed,
      turns: state.turns,
      hasConfirmedBoard: Boolean(snapshot.board),
    });
    const normalizedAnswer = normalizeClarificationAnswer({
      latestRun: snapshot.latestRun,
      answer: clarificationAnswer,
      fallbackText: trimmed,
    });
    const selectionVersion = selectionVersionRef.current;
    requestInFlightRef.current = true;
    setState((current) => ({ ...current, pendingQuery: trimmed, progress: null, error: null }));
    try {
      const accepted = await repository.createTurn({
        explorationId: snapshot.explorationId,
        query: effectiveQuery,
        baseVersion: snapshot.stateVersion,
        clientTurnId: createUuid(),
        clarificationAnswer: normalizedAnswer,
        idempotencyKey: createUuid(),
      });
      if (selectionVersion === selectionVersionRef.current) await beginRun(accepted);
    } catch (err) {
      if (selectionVersion === selectionVersionRef.current) {
        const { code, retryAfterSeconds } = extractErrorMeta(err);
        const errorMessage = getIntakeErrorCopy(code, '질문을 보내지 못했어요. 잠시 후 다시 시도해 주세요.', retryAfterSeconds);
        setState((current) => ({ ...current, pendingQuery: null, error: errorMessage }));
        if (code === 'VERSION_CONFLICT') {
          void loadConversation(snapshot.explorationId, { preserveTurns: true });
        }
        return false;
      }
    } finally {
      requestInFlightRef.current = false;
    }
  }, [beginRun, loadConversation, repository, state.snapshot, state.turns]);

  const loadOlderTurns = useCallback(async () => {
    const explorationId = state.activeExplorationId;
    if (!explorationId || state.loadingOlder || !state.hasOlderTurns) return;
    const version = loadVersionRef.current;
    setState((current) => ({ ...current, loadingOlder: true }));
    try {
      const page = await repository.listTurns({ explorationId, limit: 20, cursor: state.olderCursor ?? undefined });
      if (version !== loadVersionRef.current || activeIdRef.current !== explorationId) return;
      setState((current) => ({
        ...current,
        turns: [...page.items].reverse().concat(current.turns),
        olderCursor: page.nextCursor,
        hasOlderTurns: page.hasMore,
        loadingOlder: false,
      }));
    } catch {
      if (version !== loadVersionRef.current || activeIdRef.current !== explorationId) return;
      setState((current) => ({ ...current, loadingOlder: false, error: '이전 대화를 불러오지 못했어요.' }));
    }
  }, [repository, state.activeExplorationId, state.hasOlderTurns, state.loadingOlder]);

  const cancelRun = useCallback(async () => {
    const snapshot = state.snapshot;
    const runId = acceptedRef.current?.runId ?? snapshot?.latestRun?.runId;
    if (!snapshot || !runId) return;
    const selectionVersion = selectionVersionRef.current;
    try {
      await repository.cancelRun({ explorationId: snapshot.explorationId, runId, idempotencyKey: createUuid() });
      // 취소 요청 중 다른 대화로 전환·삭제됐으면 되살리지 않는다.
      if (selectionVersion !== selectionVersionRef.current || activeIdRef.current !== snapshot.explorationId) return;
      if (acceptedRef.current) await recoverAcceptedRun(acceptedRef.current);
      else await loadConversation(snapshot.explorationId);
    } catch {
      if (selectionVersion !== selectionVersionRef.current) return;
      setState((current) => ({ ...current, error: '실행을 취소하지 못했어요. 잠시 후 다시 시도해 주세요.' }));
    }
  }, [loadConversation, recoverAcceptedRun, repository, state.snapshot]);

  const deleteConversation = useCallback(async (explorationId: string): Promise<boolean> => {
    try {
      await repository.deleteExploration({ explorationId, idempotencyKey: createUuid() });
    } catch {
      setState((current) => ({ ...current, error: '대화를 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.' }));
      return false;
    }
    invalidateConversationCache(explorationId);
    loadVersionRef.current += 1;
    if (activeIdRef.current === explorationId) {
      closeStream();
      acceptedRef.current = null;
      activeIdRef.current = null;
      selectionVersionRef.current += 1;
      setState((current) => ({ ...current, activeExplorationId: null, snapshot: null, turns: [], progress: null, pendingQuery: null, error: null }));
    }
    // 서버 삭제는 성공했으므로, 목록 갱신이 실패해도 삭제를 거절하지 않는다(비치명적).
    try {
      await refreshSidebar();
    } catch {
      explorationsRef.current = explorationsRef.current.filter((e) => e.explorationId !== explorationId);
      setState((current) => ({
        ...current,
        explorations: current.explorations.filter((e) => e.explorationId !== explorationId),
        error: '목록을 갱신하지 못했어요. 삭제는 반영되었어요.',
      }));
    }
    return true;
  }, [closeStream, refreshSidebar, repository]);

  const toggleProgress = useCallback(() => {
    setState((current) => (current.progress ? { ...current, progress: toggleCollapsed(current.progress) } : current));
  }, []);

  const recoverCurrentRun = useCallback(async () => {
    if (acceptedRef.current) await recoverAcceptedRun(acceptedRef.current);
  }, [recoverAcceptedRun]);

  useEffect(() => {
    if (!historyEnabled) return;
    void refreshSidebar().catch(() => {
      setHistoryFailed(true);
      setState((current) => ({ ...current, loading: false }));
    });
  }, [refreshSidebar, historyEnabled]);

  useEffect(() => {
    if (activeExplorationId && activeExplorationId === activeIdRef.current) return;
    selectionVersionRef.current += 1;
    closeStream();
    acceptedRef.current = null;
    if (!activeExplorationId) {
      activeIdRef.current = null;
      setState((current) => ({ ...current, activeExplorationId: null, snapshot: null, turns: [], progress: null, pendingQuery: null, loading: false }));
      return;
    }
    void loadConversation(activeExplorationId);
    return closeStream;
  }, [activeExplorationId, closeStream, loadConversation]);

  useEffect(() => () => {
    loadVersionRef.current += 1;
    selectionVersionRef.current += 1;
    activeIdRef.current = null;
    acceptedRef.current = null;
    closeStream();
  }, [closeStream]);

  return {
    ...state,
    historyFailed,
    loadConversation,
    startConversation,
    sendTurn,
    loadOlderTurns,
    cancelRun,
    deleteConversation,
    toggleProgress,
    recoverCurrentRun,
    refreshSidebar,
  };
}
