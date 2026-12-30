import { useEffect, useRef, useState } from "react";
import type { ExplorationSummary } from "../../domain/conversation";
import type { ChatProps } from "./chatTypes";
import {
  Sidebar,
  Rail,
  DrawerHeading,
  EmptyHistory,
  NewChatButton,
  ConversationList,
  ConversationRow,
  ConversationDeleteButton,
  ConversationButton,
  ConversationTitle,
  ConversationMeta,
} from "./history.styles";

/** 부제가 제목과 같은 질문을 되풀이하지 않도록, 겹치면 상태와 시간을 보여 준다. */
function conversationSubtitle(conversation: ExplorationSummary, english = false): string {
  const normalize = (value: string) => value.replace(/[\s?!.~…]/g, "");
  const preview = conversation.lastUserQueryPreview?.trim() ?? "";
  const title = normalize(conversation.title ?? "");
  const repeats =
    !preview ||
    (title.length > 0 &&
      normalize(preview).startsWith(
        title.slice(0, Math.max(1, title.length - 1)),
      ));
  if (!repeats) return `${english ? "Last question" : "최근 질문"} · ${preview}`;
  const status =
    conversation.latestRunStatus === "COMPLETED"
      ? (english ? "Ready" : "추천 완료")
      : conversation.latestRunStatus === "FAILED"
        ? (english ? "Failed" : "추천 실패")
        : conversation.latestRunStatus
          ? (english ? "Preparing" : "추천 중")
          : (english ? "Trip conversation" : "여정 대화");
  return `${status} · ${relativeTime(conversation.updatedAt, english)}`;
}

function relativeTime(iso: string, english = false): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return "";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return english ? "Just now" : "방금 전";
  if (minutes < 60) return english ? `${minutes}m ago` : `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return english ? `${hours}h ago` : `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  if (days < 7) return english ? `${days}d ago` : `${days}일 전`;
  return new Date(iso).toLocaleDateString(english ? "en-US" : "ko-KR", {
    month: "long",
    day: "numeric",
  });
}

function useHistoryDrawer() {
  const [drawerPinned, setDrawerPinned] = useState(false);
  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("history") !== "open") return;
    setDrawerPinned(true);
    url.searchParams.delete("history");
    window.history.replaceState(window.history.state, "", url);
  }, []);
  const sidebar = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!drawerPinned) return;
    const outside = (event: Event) => {
      if (!sidebar.current?.contains(event.target as Node)) setDrawerPinned(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerPinned(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [drawerPinned]);
  return { drawerPinned, setDrawerPinned, sidebar, toggle };
}

type HistoryProps = Pick<ChatProps,
  "explorations" | "activeExplorationId" | "loading" | "historyFailed" |
  "onRetryHistory" | "onSelectConversation" | "onDeleteConversation"
> & { guest: boolean };

export function ConversationHistory({
  explorations, activeExplorationId, loading, guest, historyFailed,
  onRetryHistory, onSelectConversation, onDeleteConversation, english = false,
}: HistoryProps & {english?: boolean}) {
  const { drawerPinned, setDrawerPinned, sidebar, toggle } = useHistoryDrawer();
  const [retrying, setRetrying] = useState(false);

  return (
    <Sidebar ref={sidebar} data-empty={!explorations.length && (guest || !historyFailed)} aria-label={english ? "Trip conversations" : "여정 대화 목록"} data-open={drawerPinned}>
      <Rail>
        <button
          type="button"
          data-primary
          aria-label={english ? "New conversation" : "새 대화"}
          title={english ? "New conversation" : "새 대화"}
          onClick={() => { setDrawerPinned(false); onSelectConversation(null); }}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12 5v14M5 12h14"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
        </button>
        <button
          type="button"
          ref={toggle}
          aria-label={drawerPinned ? (english ? "Close conversations" : "대화 목록 닫기") : (english ? "Open conversations" : "대화 목록 열기")}
          aria-expanded={drawerPinned}
          title={english ? "Conversations" : "대화 목록"}
          onClick={() => setDrawerPinned((v) => !v)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 6h16M4 12h16M4 18h10"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
        {explorations.length > 0 && (
          <span className="count" aria-hidden="true">
            {explorations.length}
          </span>
        )}
      </Rail>
      <div data-drawer>
        <DrawerHeading>{english ? "Previous conversations" : "지난 여정 대화"}</DrawerHeading>
        <NewChatButton
          type="button"
          onClick={() => {
            setDrawerPinned(false);
            onSelectConversation(null);
          }}
        >
          {english ? "New conversation" : "새 대화"}
        </NewChatButton>
        {guest ? (
          <EmptyHistory>{english ? "Log in to view your previous trips." : "로그인하면 지난 여정을 볼 수 있어요."}</EmptyHistory>
        ) : historyFailed ? (
          <EmptyHistory role="status">
            {english ? "Could not load your conversations." : "대화 목록을 불러오지 못했어요."}
            <button type="button" disabled={retrying} style={{display:"block",marginTop:8,color:"inherit",textDecoration:"underline",cursor:"pointer"}}
              onClick={async () => {
                setRetrying(true);
                try { await onRetryHistory?.(); } catch { /* Keep retry available. */ }
                finally { setRetrying(false); }
              }}>
              {retrying ? (english ? "Loading…" : "불러오는 중…") : (english ? "Try again" : "다시 시도")}
            </button>
          </EmptyHistory>
        ) : !explorations.length && (
          <EmptyHistory role="status">
            {loading ? (english ? "Loading conversations…" : "대화를 불러오고 있어요.") : (english ? "Send your first question to start a conversation." : "첫 질문을 보내면 여기에 대화가 남아요.")}
          </EmptyHistory>
        )}
        <ConversationList>
          {explorations.map((conversation) => (
            <ConversationRow key={conversation.explorationId}>
              <ConversationButton
                type="button"
                $active={conversation.explorationId === activeExplorationId}
                onClick={() => {
                  setDrawerPinned(false);
                  onSelectConversation(conversation.explorationId);
                }}
              >
                <ConversationTitle>{conversation.title}</ConversationTitle>
                <ConversationMeta>
                  {conversationSubtitle(conversation, english)}
                </ConversationMeta>
              </ConversationButton>
              {onDeleteConversation && (
                <ConversationDeleteButton
                  type="button"
                  className="conv-delete"
                  aria-label={english ? `Delete ${conversation.title}` : `${conversation.title} 대화 삭제`}
                  onClick={(event) => {
                    event.stopPropagation();
                    if (
                      window.confirm(
                        english ? "Delete this conversation? This cannot be undone." : "이 대화를 삭제할까요? 되돌릴 수 없어요.",
                      )
                    ) {
                      onDeleteConversation(conversation.explorationId);
                    }
                  }}
                >
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M4 7h16M10 11v6M14 11v6M5 7l1 13a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1l1-13M9 7V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v3"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </ConversationDeleteButton>
              )}
            </ConversationRow>
          ))}
        </ConversationList>
      </div>
    </Sidebar>
  );
}
