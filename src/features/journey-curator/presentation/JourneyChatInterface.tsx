"use client";
import { useLocale } from "next-intl";

import { useCallback, useEffect, useRef } from "react";
import { buildLoginUrl } from "@/features/auth";
import { useAuthSessionStore } from "@/features/auth/public/session";
import { useBookmarkSync } from "@/features/map/public/stores";
import { canCancel, isActive } from "../domain/journeyProgress";
import JourneyProgressTimeline from "./JourneyProgressTimeline";
import HanokMarketScene from "./HanokMarketScene";
import type { ChatProps as Props } from "./chat/chatTypes";
import { AssistantResponse } from "./chat/AssistantResponse";
import { ConversationHistory } from "./chat/ConversationHistory";
import { ChatComposer, type ComposerHandle } from "./chat/ChatComposer";
import { SearchStatus } from "./chat/SearchStatus";
import {
  Page,
  Layout,
  Chat,
  ChatHeader,
  Title,
  Subtitle,
  Transcript,
  LoadOlderButton,
  MessageGroup,
  Bubble,
  Empty,
  EmptyIcon,
  SuggestionRow,
  Suggestion,
} from "./chat/transcript.styles";

export type { ClarificationAnswer } from "./chat/chatTypes";
export { creditNoticeText } from "./chat/ChatComposer";
export { findPlaces, extractPlaces } from "./chat/answerModel";

export default function JourneyChatInterface({
  explorations,
  activeExplorationId,
  turns,
  pendingQuery,
  progress,
  onToggleProgress,
  loading,
  loadingOlder,
  hasOlderTurns,
  error,
  historyFailed,
  onRetryHistory,
  onSelectConversation,
  onDeleteConversation,
  onLoadOlder,
  onSend,
  onCancel,
  onReaction,
  credits,
  creditsLoading = false,
  creditsUnavailable = false,
}: Props) {
  const guest = useAuthSessionStore((state) => state.user === null);
  const needsLogin = guest || error === "로그인이 필요해요.";
  const transcript = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pendingQuery) return;
    const box = transcript.current;
    const question = box?.querySelector<HTMLElement>("[data-current-question]");
    question?.scrollIntoView?.({ block: "start", behavior: "instant" });
  }, [pendingQuery]);
  useBookmarkSync();
  const activeProgress = progress && isActive(progress) ? progress : null;
  const isRunning = activeProgress !== null;
  const isSending = isRunning || Boolean(pendingQuery);
  const cancelable = progress !== null && canCancel(progress);
  // 이번 화면에서 방금 끝난 실행의 답만 흘려 보낸다.
  const lastTurnForFresh = turns[turns.length - 1];
  const freshTurnId =
    progress?.finished &&
    lastTurnForFresh?.runId &&
    progress.runId === lastTurnForFresh.runId
      ? lastTurnForFresh.turnId
      : null;

  const english = useLocale() === "en";
  const restoring = Boolean(loading && activeExplorationId && !isSending && !turns.length);
  const waiting = restoring || isSending;
  const composer = useRef<ComposerHandle>(null);
  const editNeedState = useCallback((label: string) => {
    composer.current?.fill(`${label.replace(/^지역: /, "")} 말고 `);
  }, []);
  const searchStatus = (
    <SearchStatus
      restoring={restoring}
      activeProgress={activeProgress}
      progress={progress}
      onToggleProgress={onToggleProgress}
    />
  );

  return (
    <Page data-chat-surface="conversation">
      <Layout>
        <ConversationHistory
          english={english}
          explorations={explorations}
          activeExplorationId={activeExplorationId}
          guest={guest}
          loading={loading}
          historyFailed={historyFailed}
          onRetryHistory={onRetryHistory}
          onSelectConversation={onSelectConversation}
          onDeleteConversation={onDeleteConversation}
        />

        <Chat>
          <ChatHeader>
            <Title>{english ? "Let’s plan your trip together" : "여행을 같이 짜볼까요?"}</Title>
            <Subtitle>
              {english ? "Tell us what you enjoy, and explore places and photos together." : "조건을 말해 주시면, 사진과 장소를 보며 함께 여행을 만들어 가요."}
            </Subtitle>
          </ChatHeader>

          <Transcript ref={transcript} aria-live="polite">
            {hasOlderTurns && (
              <LoadOlderButton
                type="button"
                disabled={loadingOlder}
                onClick={onLoadOlder}
              >
                {loadingOlder ? (english ? "Loading…" : "불러오는 중…") : (english ? "Load earlier messages" : "이전 대화 더 보기")}
              </LoadOlderButton>
            )}
            {!activeExplorationId && !pendingQuery && (
              <Empty data-message-role="assistant">
                <EmptyIcon aria-hidden><HanokMarketScene finished /></EmptyIcon>
                <h2>{english ? "Where would you like to go?" : "어디로 떠나고 싶으세요?"}</h2>
                <p>
                  {english ? "Tell us a region or the atmosphere you enjoy." : "가고 싶은 지역이나 원하는 분위기를 알려주세요."}
                </p>
                <SuggestionRow>
                  {(english ? ["A quiet rainy-day hanok walk in Seoul", "A family-friendly hanok trip in Gyeongju", "A day exploring hanoks and markets in Jeonju"] : [
                    "비 오는 날 조용한 서울 한옥 산책",
                    "아이와 함께 가기 좋은 경주 한옥 여행",
                    "전주에서 하루 동안 걷는 한옥·전통시장 여행",
                  ]).map((suggestion) => (
                    <Suggestion
                      key={suggestion}
                      type="button"
                      onClick={() => needsLogin ? composer.current?.fill(suggestion) : void onSend(suggestion)}
                    >
                      {suggestion}
                    </Suggestion>
                  ))}
                </SuggestionRow>
              </Empty>
            )}
            {restoring && searchStatus}
            {turns.map((turn) => (
              <div key={turn.turnId}>
                <MessageGroup $user>
                  <Bubble $user>{turn.query}</Bubble>
                </MessageGroup>
                <MessageGroup data-message-role="assistant">
                  {turn.response.status !== "FAILED" && freshTurnId === turn.turnId && progress && <JourneyProgressTimeline progress={progress} />}
                  <AssistantResponse
                    recovery={turn.response.status === "FAILED" && turn === lastTurnForFresh && !needsLogin && !waiting && !loading ? {
                      retry: () => composer.current?.retry(turn.query),
                      edit: () => composer.current?.fill(turn.query),
                      blocked: credits?.remainingDailyCredits === 0 || credits?.remainingMonthlyCredits === 0,
                    } : undefined}
                    turn={turn}
                    onAnswerClarification={onSend}
                    onQuickSend={onSend}
                    onEditNeedState={editNeedState}
                    onReaction={onReaction}
                    fresh={freshTurnId === turn.turnId}
                    explorationId={activeExplorationId}
                  />
                </MessageGroup>
              </div>
            ))}
            {progress?.finished && !freshTurnId && !pendingQuery &&
              (progress.steps.length > 0 || turns.length === 0) && (
                <MessageGroup data-message-role="assistant">
                  <JourneyProgressTimeline
                    progress={progress}
                    onToggle={onToggleProgress}
                  />
                </MessageGroup>
              )}
            {pendingQuery && (
              <MessageGroup $user data-current-question>
                <Bubble $user>{pendingQuery}</Bubble>
              </MessageGroup>
            )}
            {!freshTurnId && (isRunning || Boolean(pendingQuery)) && (
              <MessageGroup data-message-role="assistant">
                {searchStatus}
              </MessageGroup>
            )}
          </Transcript>

          <ChatComposer
            ref={composer}
            pendingQuery={pendingQuery}
            onSend={onSend}
            loginUrl={buildLoginUrl}
            waiting={waiting}
            needsLogin={needsLogin}
            cancelable={cancelable}
            activeExplorationId={activeExplorationId}
            credits={credits}
            creditsLoading={creditsLoading}
            creditsUnavailable={creditsUnavailable}
            error={error}
            onCancel={onCancel}
          />
        </Chat>
      </Layout>
    </Page>
  );
}
