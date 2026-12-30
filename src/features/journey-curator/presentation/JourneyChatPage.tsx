'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useAuthSessionStore } from '@/features/auth/store/useAuthSessionStore';
import JourneyChatInterface, { type ClarificationAnswer } from './JourneyChatInterface';
import { useJourneyConversation } from './hooks/useJourneyConversation';
import { useJourneyCredits } from './hooks/useJourneyCredits';
import { createJourneyReactionReporter } from '../application/journeyReactionReporter';
import type { JourneyReactionType } from '../domain/journeyReaction';
import { conversationHttpRepository } from '../infrastructure/conversationHttpRepository';

function readExplorationId(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('exploration');
}

function readInitialQuery(): string | null {
  if (typeof window === 'undefined') return null;
  return new URLSearchParams(window.location.search).get('query');
}

export default function JourneyChatPage() {
  const [selectedExplorationId, setSelectedExplorationId] = useState<string | null>(null);
  const memberId = useAuthSessionStore(state => state.user?.id);
  const conversation = useJourneyConversation(memberId ? selectedExplorationId : null, conversationHttpRepository, Boolean(memberId));
  const credits = useJourneyCredits(Boolean(memberId));
  const lastTurn = conversation.turns[conversation.turns.length - 1];
  useEffect(() => {
    if (lastTurn && ['COMPLETED', 'FAILED', 'CANCELLED'].includes(lastTurn.response.status)) void credits.refresh();
  }, [lastTurn?.turnId, lastTurn?.response.status, credits.refresh]);
  const initialQueryHandledRef = useRef(false);

  // 사용자 반응(issue #475)은 UI를 막지 않고 묶어서 보내며, 실패해도 무시한다.
  const reactionReporter = useMemo(
    () => createJourneyReactionReporter({ repository: conversationHttpRepository }),
    [],
  );
  useEffect(() => {
    const flushWhenHidden = () => {
      if (document.visibilityState === 'hidden') void reactionReporter.flush();
    };
    document.addEventListener('visibilitychange', flushWhenHidden);
    return () => {
      document.removeEventListener('visibilitychange', flushWhenHidden);
      reactionReporter.dispose();
    };
  }, [reactionReporter]);
  const reportReaction = useCallback(
    (turnId: string, type: JourneyReactionType) => {
      const explorationId = conversation.activeExplorationId;
      if (!explorationId) return;
      reactionReporter.report({ explorationId, turnId, type });
    },
    [conversation.activeExplorationId, reactionReporter],
  );

  useEffect(() => {
    const syncFromUrl = () => setSelectedExplorationId(readExplorationId());
    syncFromUrl();
    window.addEventListener('popstate', syncFromUrl);
    return () => window.removeEventListener('popstate', syncFromUrl);
  }, []);

  const selectConversation = useCallback((explorationId: string | null) => {
    const url = new URL(window.location.href);
    if (explorationId) {
      url.searchParams.set('exploration', explorationId);
    } else {
      url.searchParams.delete('exploration');
    }
    url.searchParams.delete('query');
    window.history.pushState({}, '', `${url.pathname}${url.search}`);
    setSelectedExplorationId(explorationId);
    if (explorationId) {
      void conversation.loadConversation(explorationId);
    }
  }, [conversation.loadConversation]);

  const previousActiveId = useRef<string | null>(null);
  useEffect(() => {
    // 새 대화나 뒤로가기로 URL만 먼저 바뀐 경우 이전 대화 ID를 다시 쓰지 않는다.
    if (previousActiveId.current === conversation.activeExplorationId) return;
    previousActiveId.current = conversation.activeExplorationId;
    if (!conversation.activeExplorationId || conversation.activeExplorationId === selectedExplorationId) return;
    const url = new URL(window.location.href);
    url.searchParams.set('exploration', conversation.activeExplorationId);
    url.searchParams.delete('query');
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    setSelectedExplorationId(conversation.activeExplorationId);
  }, [conversation.activeExplorationId, selectedExplorationId]);

  const selectedIdRef = useRef(selectedExplorationId);
  selectedIdRef.current = selectedExplorationId;

  const deleteConversation = useCallback(async (explorationId: string) => {
    const ok = await conversation.deleteConversation(explorationId);
    // 서버 삭제 성공 + 완료 시점에도 그 대화가 열려 있을 때만 URL·선택을 초기화한다.
    if (ok && selectedIdRef.current === explorationId) {
      const url = new URL(window.location.href);
      url.searchParams.delete('exploration');
      url.searchParams.delete('query');
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
      setSelectedExplorationId(null);
    }
  }, [conversation.deleteConversation]);

  useEffect(() => {
    if (initialQueryHandledRef.current) return;
    const initialQuery = readInitialQuery();
    if (initialQuery && !conversation.loading) {
      initialQueryHandledRef.current = true;
      // 새로고침·뒤로가기로 같은 ?query가 다시 실행돼 대화가 중복 생성되지 않도록 즉시 지운다.
      const url = new URL(window.location.href);
      url.searchParams.delete('query');
      window.history.replaceState({}, '', `${url.pathname}${url.search}`);
      void conversation.startConversation(initialQuery);
    }
  }, [conversation.loading, conversation.startConversation]);

  const send = useCallback(async (query: string, clarificationAnswer?: ClarificationAnswer) => {
    if (conversation.activeExplorationId) return conversation.sendTurn(query, clarificationAnswer);
    return Boolean(await conversation.startConversation(query));
  }, [conversation.activeExplorationId, conversation.sendTurn, conversation.startConversation]);

  return (
    <JourneyChatInterface
      explorations={conversation.explorations}
      activeExplorationId={conversation.activeExplorationId}
      turns={conversation.turns}
      pendingQuery={conversation.pendingQuery}
      progress={conversation.progress}
      onToggleProgress={conversation.toggleProgress}
      loading={conversation.loading}
      loadingOlder={conversation.loadingOlder}
      hasOlderTurns={conversation.hasOlderTurns}
      error={conversation.error}
      historyFailed={conversation.historyFailed}
      onRetryHistory={conversation.refreshSidebar}
      onSelectConversation={selectConversation}
      onDeleteConversation={deleteConversation}
      onLoadOlder={() => void conversation.loadOlderTurns()}
      onSend={send}
      onCancel={conversation.cancelRun}
      onReaction={reportReaction}
      credits={credits.credits}
      creditsLoading={credits.loading}
      creditsUnavailable={credits.unavailable}
    />
  );
}
