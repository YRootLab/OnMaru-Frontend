'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import JourneyChatInterface from './JourneyChatInterface';
import { useJourneyConversation } from './hooks/useJourneyConversation';
import { useJourneyCredits } from './hooks/useJourneyCredits';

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
  const conversation = useJourneyConversation(selectedExplorationId);
  const credits = useJourneyCredits();
  const lastTurn = conversation.turns[conversation.turns.length - 1];
  useEffect(() => {
    if (lastTurn && ['COMPLETED', 'FAILED', 'CANCELLED'].includes(lastTurn.response.status)) void credits.refresh();
  }, [lastTurn?.turnId, lastTurn?.response.status, credits.refresh]);
  const initialQueryHandledRef = useRef(false);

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
  }, [conversation]);

  useEffect(() => {
    if (!conversation.activeExplorationId || conversation.activeExplorationId === selectedExplorationId) return;
    const url = new URL(window.location.href);
    url.searchParams.set('exploration', conversation.activeExplorationId);
    url.searchParams.delete('query');
    window.history.replaceState({}, '', `${url.pathname}${url.search}`);
    setSelectedExplorationId(conversation.activeExplorationId);
  }, [conversation.activeExplorationId, selectedExplorationId]);

  const deleteConversation = useCallback(async (explorationId: string) => {
    const wasActive = selectedExplorationId === explorationId;
    await conversation.deleteConversation(explorationId);
    if (wasActive) {
      const url = new URL(window.location.href);
      url.searchParams.delete('exploration');
      url.searchParams.delete('query');
      window.history.pushState({}, '', `${url.pathname}${url.search}`);
      setSelectedExplorationId(null);
    }
  }, [conversation, selectedExplorationId]);

  useEffect(() => {
    if (initialQueryHandledRef.current) return;
    const initialQuery = readInitialQuery();
    if (initialQuery && !conversation.loading) {
      initialQueryHandledRef.current = true;
      void conversation.startConversation(initialQuery);
    }
  }, [conversation.loading, conversation.startConversation]);

  return (
    <JourneyChatInterface
      explorations={conversation.explorations}
      activeExplorationId={conversation.activeExplorationId}
      turns={conversation.turns}
      pendingQuery={conversation.pendingQuery}
      progress={conversation.progress}
      onToggleProgress={() => conversation.toggleProgress()}
      loading={conversation.loading}
      loadingOlder={conversation.loadingOlder}
      hasOlderTurns={conversation.hasOlderTurns}
      error={conversation.error}
      onSelectConversation={selectConversation}
      onDeleteConversation={deleteConversation}
      onLoadOlder={() => void conversation.loadOlderTurns()}
      onSend={async (query, clarificationAnswer) => {
        if (conversation.activeExplorationId) await conversation.sendTurn(query, clarificationAnswer);
        else await conversation.startConversation(query);
      }}
      onCancel={() => conversation.cancelRun()}
      credits={credits.credits}
      creditsLoading={credits.loading}
      creditsUnavailable={credits.unavailable}
    />
  );
}
