"use client";

import { FormEvent, useEffect, useId, useRef, useState } from "react";
import styled from "@emotion/styled";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Bookmark01Icon,
  Copy01Icon,
  Search01Icon,
  ThumbsDownIcon,
  ThumbsUpIcon,
} from "@hugeicons/core-free-icons";
import { surface } from "@/design-system/tokens";
import { useBookmarkStore } from "@/features/map/hooks/useBookmarkStore";
import type {
  ExplorationSummary,
  ExplorationTurn,
} from "../domain/conversation";
import type { JourneyBoard, PlaceResource } from "../types/exploration.types";
import type { JourneyClarification } from "../api/journeyContract";
import {
  canCancel,
  isActive,
  type JourneyProgress,
} from "../domain/journeyProgress";
import type { JourneyReactionType } from "../domain/journeyReaction";
import {
  getAnswerFallbackCopy,
  isNoResultsReason,
  getCancelledCopy,
  getClarificationCopy,
  getErrorCopy,
  getNoResultsCopy,
  getPreparingCopy,
} from "../domain/journeyStepCopy";
import JourneyProgressTimeline from "./JourneyProgressTimeline";
import HanokMarketScene from "./HanokMarketScene";
import HomeBrandAurora from "../components/HomeBrandAurora";
import JourneyStoryResult, { shortLocation } from "./JourneyStoryResult";

export type ClarificationAnswer = {
  clarificationId: string;
  slot?: string | null;
  optionId?: string | null;
  choiceId: string | null;
  text: string | null;
  skip?: boolean;
};

type Props = {
  explorations: ExplorationSummary[];
  activeExplorationId: string | null;
  turns: ExplorationTurn[];
  pendingQuery: string | null;
  progress: JourneyProgress | null;
  onToggleProgress?: () => void;
  loading: boolean;
  loadingOlder: boolean;
  hasOlderTurns: boolean;
  error: string | null;
  onSelectConversation: (explorationId: string | null) => void;
  onDeleteConversation?: (explorationId: string) => void;
  onLoadOlder: () => void;
  onSend: (
    query: string,
    clarificationAnswer?: ClarificationAnswer,
  ) => Promise<void>;
  onCancel: () => Promise<void>;
  /** 턴에 대한 내용 없는 사용자 반응을 알린다(issue #475). 실패해도 UI에는 영향이 없다. */
  onReaction?: (turnId: string, type: JourneyReactionType) => void;
  credits?: { remainingMonthlyCredits: number; monthlyLimit?: number; usedMonthlyCredits?: number; nextResetDate: string; dailyLimit?: number | null; remainingDailyCredits?: number | null; dailyResetAt?: string | null } | null;
  creditsLoading?: boolean;
  creditsUnavailable?: boolean;
};

const Page = styled.main`
  position: relative;
  isolation: isolate;
  min-height: 100dvh;
  padding: 68px 20px 24px;
  background: #fbfaf8;
  color: #202124;

  /* 홈 히어로와 같은 오로라를 이어 깔아, 검색 → 여정으로 같은 공간이 이어지는 느낌을 준다. */
  & > [data-aurora] {
    position: absolute;
    inset: 0 0 auto;
    z-index: 0;
    animation: journeyAuroraIn 700ms cubic-bezier(0.22, 1, 0.36, 1) both;
  }
  & > :not([data-aurora]) { position: relative; z-index: 1; }
  @keyframes journeyAuroraIn { from { opacity: 0; } to { opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { & > [data-aurora] { animation: none; } }

  [data-theme="dark"] & {
    background: ${surface.dark.app};
    color: #f5f5f5;
  }

  @media (max-width: 720px) {
    padding: 68px 0 0;
  }
`;

const Layout = styled.div`
  width: min(calc(100% - 40px), 1140px);
  min-height: calc(100dvh - 92px);
  margin: 0 auto;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  overflow: visible;
  position: relative;
  border: 1px solid rgba(229, 229, 227, 0.8);
  border-radius: 24px;
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0px, rgba(255, 255, 255, 0.94) 220px, #fff 520px);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  box-shadow: 0 18px 56px rgba(25, 25, 25, 0.06);

  [data-theme="dark"] & {
    background: ${surface.dark.card};
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 18px 56px rgba(0, 0, 0, 0.4);
  }

  @media (max-width: 720px) {
    width: 100%;
    grid-template-columns: 1fr;
    min-height: calc(100dvh - 68px);
    border-radius: 0;
    border-inline: 0;
  }
`;

/** 데스크톱: 얇은 레일 + 호버/클릭 시 미끄러져 나오는 대화 목록 패널. 모바일: 가로 목록. */
const Sidebar = styled.aside`
  position: relative;
  z-index: 5;
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-right: 1px solid #e5e5e3;
  border-radius: 24px 0 0 24px;
  background: #ffffff;

  @media (min-width: 721px) {
    & > [data-drawer] {
      position: absolute;
      top: 0;
      bottom: 0;
      left: 100%;
      width: 280px;
      display: flex;
      flex-direction: column;
      background: #fff;
      border: 1px solid #e5e5e3;
      border-left: 0;
      border-radius: 0 20px 20px 0;
      box-shadow: 18px 0 40px rgba(25, 25, 25, 0.08);
      opacity: 0;
      transform: translateX(-10px);
      pointer-events: none;
      transition:
        opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    &[data-open="true"] > [data-drawer],
    &:hover > [data-drawer],
    &:focus-within > [data-drawer] {
      opacity: 1;
      transform: none;
      pointer-events: auto;
    }
    [data-theme="dark"] & > [data-drawer] {
      background: ${surface.dark.surface};
      border-color: rgba(255, 255, 255, 0.08);
    }
  }

  @media (min-width: 721px) and (prefers-reduced-motion: reduce) {
    & > [data-drawer] {
      transition: none;
      transform: none;
    }
  }

  [data-theme="dark"] & {
    background: ${surface.dark.surface};
    border-color: rgba(255, 255, 255, 0.08);
  }

  @media (max-width: 720px) {
    flex-direction: row;
    overflow-x: auto;
    border-right: 0;
    border-bottom: 1px solid #e5e5e3;
    padding: 10px 12px;
    gap: 8px;
    scrollbar-width: none;

    [data-theme="dark"] & {
      border-color: rgba(255, 255, 255, 0.08);
    }
  }
`;

const Rail = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  padding: 14px 0;

  button {
    width: 42px;
    height: 42px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #e5e5e3;
    border-radius: 12px;
    background: #fff;
    color: #3a3833;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      border-color 160ms ease;
  }
  button:hover {
    background: #fff1e8;
    border-color: rgba(255, 85, 0, 0.35);
  }
  button[data-primary] {
    background: #ff5500;
    border-color: #ff5500;
    color: #fff;
  }
  button[data-primary]:hover {
    background: #e64c00;
  }
  .count {
    font-size: 13px;
    color: #55555a;
    font-variant-numeric: tabular-nums;
  }

  @media (max-width: 720px) {
    display: none;
  }
`;

const DrawerHeading = styled.p`
  margin: 16px 16px 4px;
  font-size: 14px;
  font-weight: 700;
  color: #1f1d1a;
  @media (max-width: 720px) {
    display: none;
  }
  [data-theme="dark"] & {
    color: #f5f1ea;
  }
`;

const NewChatButton = styled.button`
  margin: 12px 12px 6px;
  padding: 8px 12px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 0;
  border-radius: 10px;
  background: #ff5500;
  color: #fff;
  font: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.15s ease,
    transform 0.1s ease;

  &:hover {
    background: #e64c00;
  }
  &:active {
    transform: scale(0.98);
  }

  [data-theme="dark"] & {
    background: #ff6a10;
    &:hover {
      background: #ff8840;
    }
  }

  @media (max-width: 720px) {
    margin: 0;
    height: 34px;
    padding: 0 12px;
    white-space: nowrap;
  }
`;

const ConversationList = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 4px;
  padding: 0 10px 14px;
  overflow-y: auto;

  @media (max-width: 720px) {
    flex-direction: row;
    overflow: visible;
    padding: 0;
  }
`;

const ConversationRow = styled.div`
  position: relative;

  &:hover .conv-delete,
  &:focus-within .conv-delete {
    opacity: 1;
  }
`;

const ConversationDeleteButton = styled.button`
  position: absolute;
  top: 50%;
  right: 7px;
  transform: translateY(-50%);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: #9a9a97;
  cursor: pointer;
  opacity: 0;
  transition:
    opacity 0.12s ease,
    background 0.12s ease,
    color 0.12s ease;

  &:hover {
    background: rgba(220, 38, 38, 0.1);
    color: #dc2626;
  }
  &:focus-visible {
    opacity: 1;
    outline: 2px solid #dc2626;
    outline-offset: 1px;
  }

  @media (max-width: 720px) {
    opacity: 1;
  }

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.5);
    &:hover {
      background: rgba(248, 113, 113, 0.16);
      color: #f87171;
    }
  }
`;

const ConversationButton = styled.button<{ $active: boolean }>`
  width: 100%;
  padding: 11px 34px 11px 12px;
  border: 0;
  border-radius: 12px;
  background: ${({ $active }) => ($active ? "#FFF1E8" : "transparent")};
  color: inherit;
  text-align: left;
  cursor: pointer;
  transition: background 0.12s ease;

  &:hover {
    background: ${({ $active }) => ($active ? "#FFF1E8" : "#e5e5e3")};
  }

  [data-theme="dark"] & {
    background: ${({ $active }) => ($active ? "rgba(255, 106, 16, 0.16)" : "transparent")};
    &:hover {
      background: ${({ $active }) => ($active ? "rgba(255, 106, 16, 0.16)" : "rgba(255, 255, 255, 0.06)")};
    }
  }

  @media (max-width: 720px) {
    width: 190px;
    flex: 0 0 190px;
  }
`;

/** 월 잔여와 하루 잔여를 함께 보여 준다. 하루 한도가 먼저 막히면 그 이유와 풀리는 시각을 앞세운다. */
export function creditNoticeText(credits: {
  remainingMonthlyCredits: number; monthlyLimit?: number; nextResetDate: string;
  dailyLimit?: number | null; remainingDailyCredits?: number | null; dailyResetAt?: string | null;
}): string {
  if (credits.remainingMonthlyCredits === 0) return "이번 달 추천 횟수를 모두 사용했어요. 초기화 후 다시 이용할 수 있어요.";
  const monthly = `이번 달 ${credits.remainingMonthlyCredits}/${credits.monthlyLimit ?? credits.remainingMonthlyCredits}회`;
  if (credits.dailyLimit == null || credits.remainingDailyCredits == null) return `${monthly} 남음 · ${credits.nextResetDate} 초기화`;
  if (credits.remainingDailyCredits === 0) {
    const at = credits.dailyResetAt ? new Date(credits.dailyResetAt) : null;
    const when = at && Number.isFinite(at.getTime())
      ? at.toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" })
      : "내일";
    return `오늘 추천 ${credits.dailyLimit}회를 모두 썼어요 · ${when}부터 다시 이용할 수 있어요`;
  }
  return `오늘 ${credits.remainingDailyCredits}/${credits.dailyLimit}회 · ${monthly} 남음`;
}

/** 부제가 제목과 같은 질문을 되풀이하지 않도록, 겹치면 상태와 시간을 보여 준다. */
function conversationSubtitle(conversation: ExplorationSummary): string {
  const normalize = (value: string) => value.replace(/[\s?!.~…]/g, "");
  const preview = conversation.lastUserQueryPreview?.trim() ?? "";
  const title = normalize(conversation.title ?? "");
  const repeats = !preview || (title.length > 0 && normalize(preview).startsWith(title.slice(0, Math.max(1, title.length - 1))));
  if (!repeats) return `최근 질문 · ${preview}`;
  const status =
    conversation.latestRunStatus === "COMPLETED" ? "추천 완료"
      : conversation.latestRunStatus === "FAILED" ? "추천 실패"
        : conversation.latestRunStatus ? "추천 중" : "여정 대화";
  return `${status} · ${relativeTime(conversation.updatedAt)}`;
}

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diff)) return "";
  const minutes = Math.floor(diff / 60_000);
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}시간 전`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}일 전`;
  return new Date(iso).toLocaleDateString("ko-KR", { month: "long", day: "numeric" });
}

const ConversationTitle = styled.span`
  display: -webkit-box;
  overflow: hidden;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.45;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  word-break: keep-all;
`;

const ConversationMeta = styled.span`
  display: block;
  margin-top: 4px;
  overflow: hidden;
  color: #6b6b70;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.6);
  }
`;

const Chat = styled.section`
  display: grid;
  grid-template-rows: auto minmax(0, 1fr) auto;
  min-width: 0;
  min-height: 0;
  background: #fff;
  border-radius: 0 24px 24px 0;
  overflow: clip;

  [data-theme="dark"] & {
    background: ${surface.dark.app};
  }

  @media (max-width: 720px) {
    border-radius: 0;
  }
`;

const HeaderRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 16px;
`;

const HeaderActions = styled.div`
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
`;

const HeaderButton = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 14px;
  border: 1px solid ${({ $active }) => ($active ? "rgba(196, 87, 42, 0.5)" : "#e5e5e3")};
  border-radius: 999px;
  background: ${({ $active }) => ($active ? "#fff5f0" : "#fff")};
  color: #2b2925;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  &:hover { border-color: rgba(196, 87, 42, 0.45); }
  &:focus-visible { outline: 2px solid #c4572a; outline-offset: 2px; }
  span { color: #8a5b3d; font-size: 12px; }
`;

const HistoryPanel = styled.div`
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  z-index: 20;
  width: min(380px, calc(100vw - 32px));
  max-height: min(60vh, 520px);
  overflow-y: auto;
  padding: 8px;
  border: 1px solid #e5e5e3;
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 18px 48px rgba(25, 25, 25, 0.14);
`;

const HistoryEmpty = styled.p`
  margin: 0;
  padding: 16px;
  color: #6b6b70;
  font-size: 14px;
`;

const ChatHeader = styled.header`
  padding: 16px 24px 14px;
  border-bottom: 1px solid #ededeb;
  background: linear-gradient(
    180deg,
    rgba(255, 85, 0, 0.03) 0%,
    transparent 100%
  );

  [data-theme="dark"] & {
    border-color: rgba(255, 255, 255, 0.08);
    background: linear-gradient(
      180deg,
      rgba(255, 106, 16, 0.06) 0%,
      transparent 100%
    );
  }

  @media (max-width: 720px) {
    padding: 14px 16px 12px;
  }
`;

const Title = styled.h1`
  margin: 0;
  font-size: 18px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.3;
  color: #1a1a1a;

  [data-theme="dark"] & {
    color: #f5f5f5;
  }
`;

const Subtitle = styled.p`
  margin: 3px 0 0;
  color: #737373;
  font-size: 12.5px;
  line-height: 1.45;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.65);
  }
`;

const Transcript = styled.div`
  min-height: 0;
  overflow-y: auto;
  padding: 20px 20px;

  @media (max-width: 720px) {
    padding: 14px 10px;
  }
`;

const LoadOlderButton = styled.button`
  display: block;
  margin: 0 auto 22px;
  padding: 8px 12px;
  border: 1px solid #dededc;
  border-radius: 999px;
  background: #fff;
  color: #4a4a4a;
  font: inherit;
  font-size: 13px;
  cursor: pointer;

  [data-theme="dark"] & {
    background: ${surface.dark.card};
    border-color: rgba(255, 255, 255, 0.12);
    color: #f5f5f5;

    &:hover {
      background: ${surface.dark.elevated};
    }
  }
`;

const MessageGroup = styled.article<{ $user?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: ${({ $user }) => ($user ? "flex-end" : "flex-start")};
  gap: 8px;
  margin: 0 0 20px;
  width: 100%;
`;

const Bubble = styled.div<{ $user?: boolean }>`
  max-width: min(700px, 88%);
  padding: 10px 15px;
  border-radius: ${({ $user }) => ($user ? "18px 18px 4px 18px" : "18px 18px 18px 4px")};
  background: ${({ $user }) => ($user ? "#FF5500" : "#f1f1ef")};
  color: ${({ $user }) => ($user ? "#fff" : "#242424")};
  font-size: 15px;
  line-height: 1.65;
  white-space: pre-wrap;

  [data-theme="dark"] & {
    background: ${({ $user }) => ($user ? "#CC4300" : surface.dark.card)};
    color: ${({ $user }) => ($user ? "#fff" : "#f5f5f5")};
  }
`;

function SparkleClusterIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 18 18"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="9" cy="2.5" r="2.2" fill="#1562FF" />
      <circle cx="9" cy="15.5" r="2.2" fill="#1562FF" />
      <circle cx="2.5" cy="9" r="2.2" fill="#1562FF" />
      <circle cx="15.5" cy="9" r="2.2" fill="#1562FF" />
    </svg>
  );
}

/** GitHub Actions·Copilot 진행 화면처럼: 얇은 테두리 카드, 상태 한 줄 + 경과 시간, 체크리스트. */
function ElapsedTime() {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const timer = window.setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="elapsed">{seconds < 60 ? `${seconds}초` : `${Math.floor(seconds / 60)}분 ${seconds % 60}초`}</span>;
}

const SearchingCard = styled.div`
  display: grid;
  grid-template-columns: 168px minmax(0, 1fr);
  align-items: center;
  gap: 20px;
  width: min(560px, 100%);
  padding: 12px 20px 12px 12px;
  border: 1px solid #e8e5e1;
  border-radius: 16px;
  background: #fff;

  .scene { border-radius: 10px; overflow: hidden; }
  .status { display: grid; gap: 12px; min-width: 0; }

  [data-theme="dark"] & {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.1);
  }

  @media (max-width: 560px) {
    grid-template-columns: 1fr;
    gap: 12px;
    .scene { max-width: 240px; }
  }
`;

const SearchingHint = styled.p`
  margin: 0;
  color: #6b6b70;
  font-size: 14px;
  line-height: 1.55;
`;

const SearchingTitle = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #1f1d1a;
  font-size: 15px;
  font-weight: 700;
  .live {
    width: 8px; height: 8px; border-radius: 50%; background: #c4572a;
    box-shadow: 0 0 0 0 rgba(196, 87, 42, 0.4);
    animation: livePulse 1.6s ease-out infinite;
  }
  .elapsed { margin-left: auto; color: #8a8a8f; font-size: 13px; font-weight: 500; font-variant-numeric: tabular-nums; }
  @keyframes livePulse { 0% { box-shadow: 0 0 0 0 rgba(196, 87, 42, 0.45); } 100% { box-shadow: 0 0 0 8px rgba(196, 87, 42, 0); } }
  @media (prefers-reduced-motion: reduce) { .live { animation: none; } }
`;

const SearchingTimelineArea = styled.div`
  padding: 4px 6px 0;
`;

const SearchingStatusRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  color: #555;
  font-size: 14px;
  font-weight: 500;
  padding: 2px 4px;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.8);
  }
`;

// 로딩 중 오니 마스코트가 AI와 함께 고민하는 연출: 둥실거리고 생각 스파클이 점멸한다.
const OniThinking = styled.span`
  position: relative;
  display: inline-flex;
  flex-shrink: 0;

  img {
    width: 42px;
    height: 42px;
    object-fit: contain;
    animation: oniBob 2.4s ease-in-out infinite;
  }

  .spark {
    position: absolute;
    top: -3px;
    right: -5px;
    display: inline-flex;
    transform-origin: center;
    animation: sparkPulse 1.6s ease-in-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    img,
    .spark {
      animation: none;
    }
  }

  @keyframes oniBob {
    0%,
    100% {
      transform: translateY(0) rotate(-2deg);
    }
    50% {
      transform: translateY(-4px) rotate(2deg);
    }
  }

  @keyframes sparkPulse {
    0%,
    100% {
      transform: scale(0.65);
      opacity: 0.45;
    }
    50% {
      transform: scale(1);
      opacity: 1;
    }
  }
`;

const ResponseContainer = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 10px;
`;

const FreeTextAnswer = styled.div`
  display: flex;
  gap: 8px;
  input {
    flex: 1;
    min-width: 0;
    border: 1px solid #d9d9d7;
    border-radius: 9px;
    padding: 9px 10px;
    font: inherit;
  }
  button {
    border: 0;
    border-radius: 9px;
    padding: 0 12px;
    background: #202124;
    color: white;
    font: inherit;
    cursor: pointer;
    &:disabled {
      opacity: 0.45;
      cursor: default;
    }
  }
`;
const VisuallyHiddenLabel = styled.label`
  position: absolute;
  clip-path: inset(50%);
  overflow: hidden;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  border: 0;
  white-space: nowrap;
`;
const SkipButton = styled.button`
  min-height: 24px;
  border: 0;
  background: transparent;
  color: #777;
  padding: 2px 0;
  cursor: pointer;
  font: inherit;
  font-size: 12px;
`;
const GroundingBox = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  margin-top: 10px;
  color: #666;
  font-size: 12px;
  a {
    color: inherit;
    text-decoration: underline;
  }
  small {
    width: 100%;
    color: #888;
  }
`;

const PlacesScroll = styled.div`
  display: flex;
  gap: 14px;
  overflow-x: auto;
  padding: 4px 0 12px;
  scroll-snap-type: x mandatory;
  scrollbar-width: thin;
  width: 100%;

  & > article {
    scroll-snap-align: start;
  }
`;

const ResultPlaceCard = styled.article`
  width: min(320px, 85vw);
  flex: 0 0 min(320px, 85vw);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 18px;
  border: 1px solid #e5e5e3;
  background: #fff;
  box-shadow: 0 4px 18px rgba(0, 0, 0, 0.05);
  transition:
    transform 0.2s ease,
    box-shadow 0.2s ease;

  &:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.09);
  }

  [data-theme="dark"] & {
    background: ${surface.dark.surface};
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 4px 18px rgba(0, 0, 0, 0.35);

    &:hover {
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.5);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;
    &:hover {
      transform: none;
    }
  }
`;

const ResultImageArea = styled.div`
  position: relative;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  background: #dededc;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 0.3s ease;
  }

  &:hover img {
    transform: scale(1.04);
  }

  [data-theme="dark"] & {
    background: ${surface.dark.card};
  }
`;

const ResultImageRail = styled.div`
  display: flex;
  gap: 6px;
  padding: 8px 12px 0;
  background: #fff;

  img {
    width: 48px;
    height: 36px;
    flex: 0 0 48px;
    border-radius: 7px;
    object-fit: cover;
    border: 1px solid #e5e5e3;
  }

  [data-theme="dark"] & {
    background: ${surface.dark.surface};
    img {
      border-color: rgba(255, 255, 255, 0.12);
    }
  }
`;

const QuickActionOverlay = styled.div`
  position: absolute;
  bottom: 10px;
  left: 10px;
  display: flex;
  gap: 8px;
  z-index: 2;
`;

const QuickCircleButton = styled.button`
  width: 34px;
  height: 34px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.6);
  background: rgba(255, 255, 255, 0.9);
  backdrop-filter: blur(6px);
  color: #1a1a1a;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);

  &:hover {
    transform: scale(1.08);
    background: #fff;
    color: #ff5500;
  }

  &.saved {
    background: #ff5500;
    color: #fff;
  }

  [data-theme="dark"] & {
    border-color: rgba(255, 255, 255, 0.15);
    background: rgba(23, 30, 43, 0.85);
    color: #f5f5f5;

    &:hover {
      background: ${surface.dark.elevated};
      color: #ff6a10;
    }

    &.saved {
      background: #ff6a10;
      color: #fff;
    }
  }
`;

const ResultCardBody = styled.div`
  padding: 14px 16px 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
`;

const ResultPlaceTitle = styled.h3`
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.35;
  color: #1a1a1a;

  [data-theme="dark"] & {
    color: #f5f5f5;
  }
`;

const ResultMetaRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #666;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.65);
  }
`;

const ResultPlaceSummary = styled.p`
  margin: 4px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: #555;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.7);
  }
`;

const ReferenceLinks = styled.nav`
  display: flex;
  flex-wrap: wrap;
  gap: 6px 10px;
  margin-top: 6px;

  a {
    color: #666;
    font-size: 12px;
    line-height: 1.4;
    text-decoration: underline;
    text-underline-offset: 2px;
  }

  [data-theme="dark"] & a {
    color: rgba(216, 229, 255, 0.72);
  }
`;

const NarrativeBubble = styled.div`
  width: 100%;
  box-sizing: border-box;
  padding: 16px 18px;
  border-radius: 18px 18px 18px 4px;
  background: #fff;
  border: 1px solid #ededeb;
  color: #242424;
  font-size: 15px;
  line-height: 1.7;

  [data-theme="dark"] & {
    background: ${surface.dark.surface};
    border-color: rgba(255, 255, 255, 0.08);
    color: #f5f5f5;
  }
`;

const NarrativeText = styled.div`
  white-space: pre-wrap;
`;

const ActionRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid #f0f0ee;

  [data-theme="dark"] & {
    border-top-color: rgba(255, 255, 255, 0.08);
  }
`;

const ActionIconButton = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid ${({ $active }) => ($active ? "#FF5500" : "transparent")};
  background: ${({ $active }) => ($active ? "#FFF1E8" : "transparent")};
  color: ${({ $active }) => ($active ? "#FF5500" : "#737373")};
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;

  &:hover {
    background: ${({ $active }) => ($active ? "#FFF1E8" : "#f0f0ee")};
    color: #1a1a1a;
  }

  [data-theme="dark"] & {
    border-color: ${({ $active }) => ($active ? "#FF6A10" : "transparent")};
    background: ${({ $active }) => ($active ? "rgba(255, 106, 16, 0.16)" : "transparent")};
    color: ${({ $active }) => ($active ? "#FF6A10" : "rgba(216, 229, 255, 0.6)")};

    &:hover {
      background: ${({ $active }) => ($active ? "rgba(255, 106, 16, 0.16)" : "rgba(255, 255, 255, 0.08)")};
      color: #f5f5f5;
    }
  }
`;

const CopiedBadge = styled.span<{ $error?: boolean }>`
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  padding: 2px 6px;
  border-radius: 4px;
  background: ${({ $error }) => ($error ? "#D32F2F" : "#1a1a1a")};
  color: #fff;
  font-size: 11px;
  white-space: nowrap;

  [data-theme="dark"] & {
    background: ${({ $error }) => ($error ? "#F44336" : "#fff")};
    color: ${({ $error }) => ($error ? "#fff" : "#1a1a1a")};
  }
`;

const Source = styled.p`
  margin: 8px 0 0;
  padding: 0;
  color: #777;
  font-size: 11px;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.5);
  }
`;

const Empty = styled.div`
  max-width: 460px;
  margin: 16px auto;
  padding: 24px 20px;
  color: #5f5f5f;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  h2 {
    margin: 0 0 6px;
    color: #202124;
    font-size: 19px;
    font-weight: 700;
    letter-spacing: -0.02em;

    [data-theme="dark"] & {
      color: #f5f5f5;
    }
  }

  p {
    margin: 0;
    color: #737373;
    font-size: 13.5px;
    line-height: 1.5;
  }

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.65);
  }
`;

const EmptyIcon = styled.div`
  width: 52px;
  height: 52px;
  margin-bottom: 14px;
  border-radius: 50%;
  background: linear-gradient(135deg, #fff1e8 0%, #ffd9c0 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;

  [data-theme="dark"] & {
    background: linear-gradient(
      135deg,
      rgba(255, 106, 16, 0.2) 0%,
      rgba(255, 136, 64, 0.1) 100%
    );
  }
`;

const SuggestionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 18px;
`;

const Suggestion = styled.button`
  padding: 7px 13px;
  border: 1px solid #ffd9c0;
  border-radius: 999px;
  background: #fff9f6;
  color: #cc4300;
  font: inherit;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.15s ease;

  &:hover {
    background: #fff1e8;
    border-color: #ffb380;
    transform: translateY(-1px);
  }

  [data-theme="dark"] & {
    background: rgba(255, 106, 16, 0.1);
    border-color: rgba(255, 106, 16, 0.25);
    color: #ffb380;

    &:hover {
      background: rgba(255, 106, 16, 0.18);
      border-color: rgba(255, 106, 16, 0.4);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
`;

const DEFAULT_SUGGESTED_KEYWORDS = [
  "근처 전통시장도 함께 넣어줘",
  "도보로 걷기 편한 동선으로 바꿔줘",
  "조용한 한옥 카페도 추가해줘",
  "비 오는 날 어울리는 고택 코스는?",
  "아이와 함께 가기 좋은 곳으로 추천해줘",
  "역사 해설이 있는 명소 위주로 볼래",
];

const ComposerArea = styled.div`
  display: flex;
  flex-direction: column;
  border-top: 1px solid #ededeb;
  background: #fff;
  padding: 12px 20px 14px;
  min-width: 0;

  [data-theme="dark"] & {
    border-color: rgba(255, 255, 255, 0.08);
    background: ${surface.dark.app};
  }

  @media (max-width: 720px) {
    padding: 10px 12px 12px;
  }
`;

const ComposerError = styled.p`
  margin: 0;
  padding: 12px 16px;
  border: 1px solid #f3c7b3;
  border-radius: 14px;
  background: #fff5f0;
  color: #8a2f12;
  font-size: 15px;
  line-height: 1.55;
  word-break: keep-all;
`;

const ComposerInner = styled.div`
  width: min(760px, 100%);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
  min-width: 0;
`;
const CreditNotice = styled.span<{ $exhausted: boolean }>`
  color: ${({ $exhausted }) => ($exhausted ? "#b42318" : "inherit")};
  font-weight: ${({ $exhausted }) => ($exhausted ? 600 : 500)};
`;

const QuickChipsRow = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 2px 4px;
  scrollbar-width: none;
  min-width: 0;

  &::-webkit-scrollbar {
    display: none;
  }
`;

// 입력창 위 추천 칩 행: 가로 스크롤바가 숨겨져 데스크톱에서 넘길 수 없으므로
// 줄바꿈으로 모든 칩이 항상 보이게 한다.
const ComposerChipsRow = styled(QuickChipsRow)`
  flex-wrap: wrap;
  overflow: visible;
  gap: 8px;
  padding: 0;
`;

const NeedStateBlock = styled.div`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 6px;
  margin-top: 10px;
`;

const NeedStateLabel = styled.span`
  color: #777;
  font-size: 12px;
`;

const QuickChipButton = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border: 0;
  border-radius: 999px;
  background: #f5f3f0;
  color: #4a4642;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;


  &:hover {
    background: #efe9e2;
    color: #1f1d1a;
  }

  [data-theme="dark"] & {
    background: ${surface.dark.card};
    border-color: rgba(255, 255, 255, 0.12);
    color: #f5f5f5;

    &:hover {
      background: ${surface.dark.elevated};
      border-color: rgba(255, 255, 255, 0.2);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &:hover {
      transform: none;
    }
  }
`;

const ComposerWrapper = styled.div`
  position: relative;
  width: 100%;
  isolation: isolate;

  @keyframes chatAmbientGlow {
    0% {
      background-position: 0% 50%;
      filter: blur(14px);
      transform: scale(0.995);
      opacity: 0.35;
    }
    50% {
      background-position: 100% 50%;
      filter: blur(18px);
      transform: scale(1.008);
      opacity: 0.5;
    }
    100% {
      background-position: 0% 50%;
      filter: blur(14px);
      transform: scale(0.995);
      opacity: 0.35;
    }
  }

  &::before {
    content: "";
    position: absolute;
    inset: -6px;
    border-radius: 9999px;
    background: linear-gradient(
      120deg,
      rgba(255, 85, 0, 0.32) 0%,
      rgba(255, 136, 64, 0.24) 35%,
      rgba(255, 60, 0, 0.16) 70%,
      rgba(255, 106, 16, 0.3) 100%
    );
    background-size: 250% 250%;
    filter: blur(14px);
    opacity: 0.8;
    pointer-events: none;
    animation: chatAmbientGlow 7s ease-in-out infinite;
    transition:
      opacity 0.3s ease,
      filter 0.3s ease;
    z-index: 0;
  }

  &::after {
    content: "";
    position: absolute;
    inset: -3px;
    border-radius: 9999px;
    background: radial-gradient(
      220px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
      rgba(255, 85, 0, 0.18) 0%,
      rgba(255, 136, 64, 0.08) 45%,
      transparent 80%
    );
    filter: blur(16px);
    opacity: calc(var(--mouse-active, 0) * 0.7);
    pointer-events: none;
    transition: opacity 0.25s ease;
    z-index: 1;
  }

  &:hover::before,
  &:focus-within::before {
    opacity: 0.35;
    filter: blur(16px);
  }

  [data-theme="dark"] & {
    &::before {
      background: linear-gradient(
        120deg,
        rgba(255, 106, 16, 0.38) 0%,
        rgba(255, 136, 64, 0.24) 35%,
        rgba(255, 60, 0, 0.18) 70%,
        rgba(255, 106, 16, 0.35) 100%
      );
      background-size: 250% 250%;
      filter: blur(16px);
      opacity: 0.85;
      animation: chatAmbientGlow 7s ease-in-out infinite;
    }

    &::after {
      background: radial-gradient(
        220px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
        rgba(255, 106, 16, 0.2) 0%,
        rgba(255, 136, 64, 0.09) 45%,
        transparent 80%
      );
    }
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`;

const Composer = styled.form`
  position: relative;
  z-index: 2;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(255, 255, 255, 0.96);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-radius: 9999px;
  padding: 6px 8px 6px 22px;
  border: 1.5px solid rgba(255, 85, 0, 0.28);
  box-shadow:
    0 0 0 1px rgba(255, 85, 0, 0.06),
    0 4px 16px -4px rgba(255, 85, 0, 0.08),
    0 10px 28px -8px rgba(255, 136, 64, 0.08);
  transition: all 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  box-sizing: border-box;

  &:hover {
    border-color: rgba(255, 85, 0, 0.55);
    box-shadow:
      0 0 0 1.5px rgba(255, 85, 0, 0.12),
      0 6px 20px -4px rgba(255, 85, 0, 0.12),
      0 12px 32px -8px rgba(255, 136, 64, 0.12);
  }

  &:focus-within {
    transform: translateY(-2px);
    border-color: #ff5500;
    box-shadow:
      0 0 0 2px rgba(255, 85, 0, 0.3),
      0 0 16px rgba(255, 85, 0, 0.1),
      0 8px 24px rgba(255, 136, 64, 0.08);
  }

  [data-theme="dark"] & {
    background: rgba(22, 28, 40, 0.88);
    border: 1.5px solid rgba(255, 106, 16, 0.45);
    box-shadow:
      0 0 0 1px rgba(255, 106, 16, 0.2),
      0 8px 32px 0 rgba(0, 0, 0, 0.45),
      0 0 24px rgba(255, 106, 16, 0.18);

    &:hover {
      border-color: rgba(255, 106, 16, 0.65);
      box-shadow:
        0 0 0 1.5px rgba(255, 106, 16, 0.28),
        0 8px 32px 0 rgba(0, 0, 0, 0.5),
        0 0 28px rgba(255, 106, 16, 0.25);
    }

    &:focus-within {
      border-color: #ff6a10;
      box-shadow:
        0 0 0 2px rgba(255, 106, 16, 0.4),
        0 0 16px rgba(255, 106, 16, 0.12),
        0 14px 44px rgba(0, 0, 0, 0.6);
    }
  }

  @media (max-width: 640px) {
    padding: 5px 6px 5px 16px;
    gap: 8px;
  }
`;

const ComposerNotice = styled.p`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 4px 14px;
  margin: 0;
  font-size: 13px;
  color: #6b6b70;
  padding: 0;

  & > span + span::before {
    content: "·";
    margin-right: 14px;
    color: #b5b5ba;
  }

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.45);
  }
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  outline: none;
  caret-color: #ff5500;
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  color: #111827;
  padding: 10px 0;
  box-sizing: border-box;

  &::placeholder {
    color: #8c8c88;
  }

  [data-theme="dark"] & {
    color: #f5f5f5;
    caret-color: #ff6a10;

    &::placeholder {
      color: rgba(255, 255, 255, 0.4);
    }
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.6;
  }
`;

const SendButton = styled.button`
  flex-shrink: 0;
  height: 40px;
  padding: 0 18px;
  border: 0;
  border-radius: 9999px;
  background: #ff5500;
  color: #fff;
  font: inherit;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
  box-sizing: border-box;
  cursor: pointer;
  box-shadow: 0 4px 14px 0 rgba(255, 85, 0, 0.38);
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover:not(:disabled) {
    background: #e64c00;
    transform: scale(1.04);
    box-shadow: 0 6px 18px 0 rgba(255, 85, 0, 0.48);
  }

  &:active:not(:disabled) {
    transform: scale(0.97);
  }

  &:disabled {
    cursor: not-allowed;
    opacity: 0.45;
    box-shadow: none;
  }

  [data-theme="dark"] & {
    background: #ff6a10;

    &:hover:not(:disabled) {
      background: #e65a00;
    }
  }

  @media (max-width: 640px) {
    height: 36px;
    padding: 0 14px;
    font-size: 12px;
  }
`;

export function findPlaces(
  board: JourneyBoard | null,
  fallbackPlanId?: string,
): PlaceResource[] {
  if (!board) return [];

  // 1) Direct PlaceResource from board.resources
  if (Array.isArray(board.resources) && board.resources.length > 0) {
    const places = board.resources.filter(
      (resource): resource is PlaceResource => resource?.ref?.type === "PLACE",
    );
    if (places.length > 0) return places;
  }

  // 2) Fallback: candidate references resolved from resources or containing place
  if (Array.isArray(board.candidates) && board.candidates.length > 0) {
    const candidatePlaces = board.candidates
      .map((c) => {
        if ((c as any).place) return (c as any).place as PlaceResource;
        if (Array.isArray(board.resources)) {
          return board.resources.find(
            (r): r is PlaceResource =>
              r?.ref?.type === "PLACE" && r?.ref?.id === c.placeRef?.id,
          );
        }
        return undefined;
      })
      .filter((p): p is PlaceResource => Boolean(p));
    if (candidatePlaces.length > 0) return candidatePlaces;
  }

  // 3) Fallback: BentoJourneyPlan structure (hanokCard + routeCard)
  const bento = board as any;
  const planKey =
    typeof bento.id === "string" && bento.id.trim()
      ? bento.id.trim()
      : (fallbackPlanId?.trim() ?? "");
  const fallbackPlaces: PlaceResource[] = [];
  if (!planKey) return fallbackPlaces;
  if (bento.hanokCard) {
    fallbackPlaces.push({
      ref: { type: "PLACE", id: `place-${planKey}-hanok` },
      title: bento.hanokCard.title || "추천 한옥",
      category: "전통 한옥",
      regionRef: { type: "REGION", id: "region-default" },
      summary:
        bento.hanokCard.architecturalPoint ||
        bento.hanokCard.location ||
        "고즈넉한 정취의 전통 한옥",
      image: bento.hanokCard.imageUrl
        ? {
            url: bento.hanokCard.imageUrl,
            alt: bento.hanokCard.title || "추천 한옥",
            sourceName: "온마루 아카이브",
          }
        : null,
      location: null,
      sourceRefs: [],
      unavailableFields: [],
    });
  }
  if (Array.isArray(bento.routeCard?.stops)) {
    bento.routeCard.stops.forEach((stop: any, idx: number) => {
      fallbackPlaces.push({
        ref: { type: "PLACE", id: `place-${planKey}-stop-${idx + 1}` },
        title: stop.name,
        category: stop.category || "명소",
        regionRef: { type: "REGION", id: "region-default" },
        summary: stop.description || `${stop.time || ""} 방문 코스`.trim(),
        image: null,
        location: null,
        sourceRefs: [],
        unavailableFields: [],
      });
    });
  }

  return fallbackPlaces;
}

const PLACE_PLACEHOLDER_IMAGE = "/images/hanok/hanok-main.png";

/**
 * 턴 응답에서 추천 장소를 추출한다.
 * 1) response.board 우선, 2) 비어 있으면 response.proposal.board 로 폴백.
 */
export function extractPlaces(turn: ExplorationTurn): PlaceResource[] {
  const fromBoard = findPlaces(turn.response.board, turn.turnId);
  if (fromBoard.length > 0) return fromBoard;
  return findPlaces(turn.response.proposal?.board ?? null, turn.turnId);
}

/** 추천 이유는 candidates[].reason이 있는 경우에만 장소 ID별로 모은다. */
function buildReasonMap(
  candidateLists: Array<
    | ReadonlyArray<{ placeRef?: { id?: string }; reason?: string | null }>
    | undefined
  >,
): Map<string, string> {
  const reasons = new Map<string, string>();
  for (const list of candidateLists) {
    for (const candidate of list ?? []) {
      const id = candidate?.placeRef?.id;
      if (id && candidate.reason) reasons.set(id, candidate.reason);
    }
  }
  return reasons;
}

/** 지역명은 응답의 RegionResource.title만 쓴다. 없으면 null(지역 항목 숨김). */
function buildRegionTitles(
  resourceLists: Array<ReadonlyArray<unknown> | undefined>,
): Map<string, string> {
  const titles = new Map<string, string>();
  for (const list of resourceLists) {
    for (const resource of list ?? []) {
      const region = resource as {
        ref?: { type?: string; id?: string };
        title?: string;
      };
      if (region?.ref?.type === "REGION" && region.ref.id && region.title)
        titles.set(region.ref.id, region.title);
    }
  }
  return titles;
}

const safeNeedLabels: Readonly<Record<string, string>> = {
  "concept:temple": "사찰",
  "concept:quiet": "조용한 분위기",
  "concept:hanok": "한옥",
  "concept:walk": "산책",
  HANOK: "한옥",
  TRADITIONAL_MARKET: "전통시장",
  HISTORY: "역사",
  HISTORICAL_SIGNIFICANCE: "역사적 의미",
  ARCHITECTURE: "전통 건축",
  CULTURAL_PRACTICE: "문화 체험",
  VISIT_POINT: "관람 포인트",
  FAMILY_SUITABILITY: "가족 동반",
  QUIETNESS: "고즈넉함",
  ACCESSIBILITY: "이동 편의",
  INDEPENDENCE_MOVEMENT: "독립운동 유적",
  JOSEON_PERIOD: "조선시대 유산",
  K_CONTENT: "K-콘텐츠 촬영지",
  SOLO: "혼자 여행",
  COUPLE: "둘이서",
  FAMILY: "가족 여행",
  FRIENDS: "친구와 함께",
  QUIET: "조용한 분위기",
  LIVELY: "활기찬 분위기",
  WALKABLE: "걷기 좋은 길",
};

function resolveNeedStateLabels(
  needState: ExplorationTurn["response"]["needState"],
  regionTitles: ReadonlyMap<string, string>,
): string[] {
  if (!needState) return [];
  const whereLabels = needState.where.flatMap((code) => {
    const title = regionTitles.get(code);
    return title ? [`지역: ${title}`] : [];
  });
  const whatLabels = needState.what.flatMap((code) => {
    const label = safeNeedLabels[code];
    return label ? [label] : [];
  });
  return [...whereLabels, ...whatLabels];
}

const ResultPlaceReason = styled.p`
  margin: 6px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: #444;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.8);
  }
`;

const ResultPlaceAddress = styled.p`
  margin: 4px 0 0;
  font-size: 12px;
  color: #888;

  [data-theme="dark"] & {
    color: rgba(216, 229, 255, 0.5);
  }
`;

function ResultPlaceCardItem({
  place,
  regionTitle,
  reason,
  sources,
  onOpenMap,
}: {
  place: PlaceResource;
  regionTitle?: string | null;
  reason?: string | null;
  sources?: string[];
  onOpenMap?: () => void;
}) {
  const isBookmarked = useBookmarkStore((s) => s.isBookmarked(place.ref.id));
  const toggleBookmark = useBookmarkStore((s) => s.toggleBookmark);

  const handleOpenMap = () => {
    onOpenMap?.();
    const params = new URLSearchParams();
    if (place.ref.id) params.set("id", place.ref.id);
    if (place.title) params.set("title", place.title);
    if (place.location?.latitude != null)
      params.set("lat", String(place.location.latitude));
    if (place.location?.longitude != null)
      params.set("lng", String(place.location.longitude));
    if (place.category) params.set("category", place.category);
    if (place.image?.url) params.set("image", place.image.url);
    window.open(`/map?${params.toString()}`, "_blank");
  };

  const handleToggleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleBookmark({
      id: place.ref.id,
      name: place.title,
      category: place.category,
      image: place.image?.url,
      lat: place.location?.latitude,
      lng: place.location?.longitude,
    });
  };

  const imageAlt = place.image?.alt || place.title;
  const gallery = (
    place.images?.length ? place.images : place.image ? [place.image] : []
  ).slice(0, 5);

  return (
    <ResultPlaceCard tabIndex={0}>
      <ResultImageArea>
        {place.image?.url ? (
          <img src={place.image.url} alt={imageAlt} />
        ) : (
          <img
            src={PLACE_PLACEHOLDER_IMAGE}
            alt={`${place.title} 기본 이미지`}
          />
        )}
        <QuickActionOverlay>
          <QuickCircleButton
            type="button"
            aria-label={`${place.title} 지도에서 보기`}
            title="지도에서 보기"
            onClick={handleOpenMap}
          >
            <HugeiconsIcon icon={Search01Icon} size={16} />
          </QuickCircleButton>
          <QuickCircleButton
            type="button"
            aria-label={`${place.title} ${isBookmarked ? "저장 해제" : "저장하기"}`}
            title={isBookmarked ? "저장됨" : "저장하기"}
            className={isBookmarked ? "saved" : ""}
            onClick={handleToggleBookmark}
          >
            <HugeiconsIcon
              icon={Bookmark01Icon}
              size={16}
              fill={isBookmarked ? "currentColor" : "none"}
            />
          </QuickCircleButton>
        </QuickActionOverlay>
      </ResultImageArea>
      {gallery.length > 1 && (
        <ResultImageRail aria-label={`${place.title} 사진 더 보기`}>
          {gallery.map((item, index) => (
            <img
              key={`${item.url}-${index}`}
              src={item.url}
              alt={`${place.title} 사진 ${index + 1}`}
              loading="lazy"
            />
          ))}
        </ResultImageRail>
      )}
      <ResultCardBody>
        <ResultPlaceTitle>{place.title}</ResultPlaceTitle>
        <ResultMetaRow>
          <span>{place.category}</span>
          {regionTitle && (
            <>
              <span>·</span>
              <span>{regionTitle}</span>
            </>
          )}
        </ResultMetaRow>
        {place.address && (
          <ResultPlaceAddress>{place.address}</ResultPlaceAddress>
        )}
        {reason && <ResultPlaceReason>{reason}</ResultPlaceReason>}
        {sources?.length ? (
          <ResultPlaceReason>출처: {sources.join(", ")}</ResultPlaceReason>
        ) : null}
        {place.summary && (
          <ResultPlaceSummary>{place.summary}</ResultPlaceSummary>
        )}
        {place.referenceLinks?.length ? (
          <ReferenceLinks aria-label={`${place.title} 참고 자료`}>
            {place.referenceLinks.slice(0, 3).map((link) => (
              <a
                key={`${link.sourceName}-${link.url}`}
                href={link.url}
                target="_blank"
                rel="noreferrer"
              >
                {link.label} · {link.sourceName}
              </a>
            ))}
          </ReferenceLinks>
        ) : null}
      </ResultCardBody>
    </ResultPlaceCard>
  );
}

const FALLBACK_REGION_SUGGESTIONS: ReadonlyArray<{
  id: string;
  label: string;
}> = [
  { id: "region-seoul", label: "서울" },
  { id: "region-jeonju", label: "전주" },
  { id: "region-gyeongju", label: "경주" },
  { id: "region-andong", label: "안동" },
  { id: "region-busan", label: "부산" },
  { id: "region-gangneung", label: "강릉" },
  { id: "region-jeju", label: "제주" },
];

function ClarificationBlock({
  clarification,
  onAnswer,
  onQuickSend,
  onReaction,
}: {
  clarification: JourneyClarification | null;
  onAnswer?: (label: string, answer: ClarificationAnswer) => void;
  onQuickSend?: (query: string) => void;
  onReaction?: (type: JourneyReactionType) => void;
}) {
  const [freeText, setFreeText] = useState("");
  const freeTextId = useId();
  if (!clarification) {
    return (
      <ResponseContainer>
        <Bubble>{getClarificationCopy()}</Bubble>
        <QuickChipsRow aria-label="추천 지역 선택">
          {FALLBACK_REGION_SUGGESTIONS.map((region) => (
            <QuickChipButton
              key={region.id}
              type="button"
              onClick={() => onQuickSend?.(region.label)}
            >
              {region.label}
            </QuickChipButton>
          ))}
        </QuickChipsRow>
      </ResponseContainer>
    );
  }
  const submitText = () => {
    const text = freeText.trim();
    if (!text) return;
    onReaction?.("CLARIFICATION_FREE_INPUT");
    onAnswer?.(text, {
      clarificationId: clarification.id,
      slot: clarification.slot ?? null,
      optionId: null,
      choiceId: null,
      text,
    });
    setFreeText("");
  };
  const serverChoices = clarification.options?.length
    ? clarification.options
    : clarification.choices;
  const displayedChoices =
    serverChoices.length > 0
      ? serverChoices
      : clarification.reason === "REGION_MISSING"
        ? FALLBACK_REGION_SUGGESTIONS
        : [];

  return (
    <ResponseContainer>
      {clarification.preface && <Bubble>{clarification.preface}</Bubble>}
      <Bubble>{clarification.question}</Bubble>
      {displayedChoices.length > 0 ? (
        <QuickChipsRow aria-label="선택지">
          {displayedChoices.map((choice) => (
            <QuickChipButton
              key={choice.id}
              type="button"
              onClick={() => {
                onReaction?.("CLARIFICATION_CHOICE");
                onAnswer?.(choice.label, {
                  clarificationId: clarification.id,
                  slot: clarification.slot ?? null,
                  optionId: serverChoices.length > 0 ? choice.id : null,
                  choiceId: null,
                  text: choice.label,
                });
              }}
            >
              {choice.label}
            </QuickChipButton>
          ))}
        </QuickChipsRow>
      ) : null}
      {clarification.allowFreeText && (
        <FreeTextAnswer>
          <VisuallyHiddenLabel htmlFor={freeTextId}>
            명확화 답변 직접 입력
          </VisuallyHiddenLabel>
          <input
            id={freeTextId}
            name="clarificationText"
            value={freeText}
            onChange={(event) => setFreeText(event.target.value)}
            placeholder="지역이나 원하는 한옥·전통 공간 조건 입력"
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                if (event.nativeEvent.isComposing || event.keyCode === 229)
                  return;
                submitText();
              }
            }}
          />
          <button
            type="button"
            disabled={!freeText.trim()}
            onClick={submitText}
          >
            답변
          </button>
        </FreeTextAnswer>
      )}
      {clarification.allowSkip !== false && (
        <SkipButton
          type="button"
          onClick={() => {
            onReaction?.("CLARIFICATION_SKIP");
            onAnswer?.("이대로 찾아줘", {
              clarificationId: clarification.id,
              slot: clarification.slot ?? null,
              optionId: null,
              choiceId: null,
              text: "이대로 찾아줘",
              skip: true,
            });
          }}
        >
          이대로 찾아줘
        </SkipButton>
      )}
    </ResponseContainer>
  );
}

function AssistantResponse({
  turn,
  onAnswerClarification,
  onQuickSend,
  onEditNeedState,
  onReaction,
  fresh = false,
  explorationId = null,
}: {
  explorationId?: string | null;
  turn: ExplorationTurn;
  onAnswerClarification?: (label: string, answer: ClarificationAnswer) => void;
  onQuickSend?: (query: string) => void;
  onEditNeedState?: (label: string) => void;
  onReaction?: (turnId: string, type: JourneyReactionType) => void;
  fresh?: boolean;
}) {
  const { response } = turn;
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const react = (type: JourneyReactionType) => onReaction?.(turn.turnId, type);

  if (response.status === "PENDING") return null;
  if (response.status === "CANCELLED")
    return <Bubble>{getCancelledCopy()}</Bubble>;
  if (response.status === "FAILED") {
    const requestId = response.error?.requestId;
    return (
      <Bubble>
        {getErrorCopy(response.error?.code)}
        {requestId ? ` 요청 번호: ${requestId}` : ""}
      </Bubble>
    );
  }
  if (response.outcome === "NO_RESULTS") {
    return (
      <Bubble>
        {getNoResultsCopy(
          isNoResultsReason(response.degradedReason)
            ? response.degradedReason
            : null,
        )}
      </Bubble>
    );
  }
  if (response.outcome === "CLARIFICATION_REQUIRED") {
    return (
      <ClarificationBlock
        clarification={response.clarification}
        onAnswer={onAnswerClarification}
        onQuickSend={onQuickSend}
        onReaction={react}
      />
    );
  }

  const places = extractPlaces(turn);
  const regionTitles = buildRegionTitles([
    response.board?.resources,
    response.proposal?.board?.resources,
  ]);
  const needStateLabels = resolveNeedStateLabels(
    response.needState,
    regionTitles,
  );
  const reasonByPlace = buildReasonMap([
    response.board?.candidates,
    response.proposal?.board?.candidates,
  ]);
  const resultBoard = response.board ?? response.proposal?.board;
  const evidenceById = new Map(
    (resultBoard?.evidence ?? []).map((e) => [e.id, e.sourceName]),
  );
  const textSummary =
    response.summary ||
    response.board?.querySummary ||
    (response.board as any)?.tagline ||
    (response.board as any)?.title ||
    getAnswerFallbackCopy(response.outcome);

  const genericSummary =
    !textSummary ||
    textSummary.trim().length < 14 ||
    textSummary === getAnswerFallbackCopy(response.outcome) ||
    /^추천 장소$/.test(textSummary.trim()) ||
    (textSummary.includes("여행 코스") && textSummary.length < 24);
  const leadRegion = places
    .map((p) => shortLocation(p.address)?.split(" · ")[0])
    .find(Boolean);
  const storyLead = genericSummary
    ? `${leadRegion ? `${leadRegion}에서 ` : ""}말씀하신 분위기에 맞는 곳 ${places.length}곳을 골라 봤어요. 왜 골랐는지와 함께 차례로 소개할게요.`
    : textSummary;
  const evidenceSources = Array.from(evidenceById.values()).filter(Boolean);

  const handleCopy = async () => {
    setCopyStatus("idle");
    try {
      if (!navigator?.clipboard?.writeText) {
        throw new Error("Clipboard API unavailable");
      }
      await navigator.clipboard.writeText(textSummary);
      setCopyStatus("copied");
      setTimeout(() => setCopyStatus("idle"), 1500);
    } catch {
      setCopyStatus("error");
      setTimeout(() => setCopyStatus("idle"), 2500);
    }
  };

  return (
    <ResponseContainer>
      {/* 사진과 글 형식의 추천 이야기: 리드 문장이 흘러나온 뒤 장소 챕터가 차례로 드러난다. */}
      {places.length > 0 ? (
        <JourneyStoryResult
          lead={storyLead}
          places={places}
          reasonByPlace={reasonByPlace}
          onOpenPlace={() => react("CARD_CLICK")}
          animate={fresh}
          explorationId={explorationId}
          runId={turn.runId}
          query={turn.query}
        />
      ) : (
        <NarrativeText>{textSummary}</NarrativeText>
      )}

      <NarrativeBubble>
        {needStateLabels.length > 0 && (
          <NeedStateBlock aria-label="이해한 조건">
            <NeedStateLabel>이 조건으로 찾았어요 · 눌러서 바꿀 수 있어요</NeedStateLabel>
            <QuickChipsRow>
              {needStateLabels.map((label) => (
                <QuickChipButton
                  key={label}
                  type="button"
                  aria-label={`${label} 조건 수정`}
                  onClick={() => {
                    react("CHIP_EDIT");
                    onEditNeedState?.(label);
                  }}
                >
                  {label}
                </QuickChipButton>
              ))}
            </QuickChipsRow>
          </NeedStateBlock>
        )}
        {response.unverifiedConditionsStatus === "REPORTED" &&
        response.unverifiedConditions?.length ? (
          <GroundingBox>
            <span>확인되지 않은 조건</span>
            {response.unverifiedConditions.map((item) => (
              <small key={item}>{item}</small>
            ))}
          </GroundingBox>
        ) : null}
        {places.some((place) => place.image?.sourceName) && (
          <Source>
            사진 출처:{" "}
            {[...new Set(places.map((place) => place.image?.sourceName).filter(Boolean))].join(", ")}
          </Source>
        )}
        {evidenceSources.length > 0 && (
          <Source>추천 근거: {evidenceSources.join(", ")}</Source>
        )}
        <ActionRow>
          <ActionIconButton
            type="button"
            aria-label="도움이 되었어요"
            title="좋아요"
            $active={feedback === "up"}
            onClick={() => {
              const next = feedback === "up" ? null : "up";
              setFeedback(next);
              if (next) react("LIKE");
            }}
          >
            <HugeiconsIcon icon={ThumbsUpIcon} size={16} />
          </ActionIconButton>
          <ActionIconButton
            type="button"
            aria-label="아쉬워요"
            title="아쉬워요"
            $active={feedback === "down"}
            onClick={() => {
              const next = feedback === "down" ? null : "down";
              setFeedback(next);
              if (next) react("DISLIKE");
            }}
          >
            <HugeiconsIcon icon={ThumbsDownIcon} size={16} />
          </ActionIconButton>
          <ActionIconButton
            type="button"
            aria-label={copyStatus === "error" ? "복사 실패" : "답변 복사하기"}
            title="복사"
            onClick={handleCopy}
          >
            <HugeiconsIcon icon={Copy01Icon} size={16} />
            {copyStatus === "copied" && (
              <CopiedBadge role="status">복사됨</CopiedBadge>
            )}
            {copyStatus === "error" && (
              <CopiedBadge $error role="alert">
                복사 실패
              </CopiedBadge>
            )}
          </ActionIconButton>
        </ActionRow>
      </NarrativeBubble>
    </ResponseContainer>
  );
}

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
  const [draft, setDraft] = useState("");
  const [drawerPinned, setDrawerPinned] = useState(false);
  const historyRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!drawerPinned) return;
    const onPointer = (event: MouseEvent) => {
      if (historyRef.current && !historyRef.current.contains(event.target as Node)) setDrawerPinned(false);
    };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setDrawerPinned(false); };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [drawerPinned]);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeProgress = progress && isActive(progress) ? progress : null;
  const isRunning = activeProgress !== null;
  const cancelable = progress !== null && canCancel(progress);
  // 이번 화면에서 방금 끝난 실행의 답만 흘려 보낸다.
  const lastTurnForFresh = turns[turns.length - 1];
  const freshTurnId =
    progress?.finished &&
    lastTurnForFresh?.runId &&
    progress.runId === lastTurnForFresh.runId
      ? lastTurnForFresh.turnId
      : null;

  const handleChipClick = (keyword: string) => {
    setDraft(keyword);
    inputRef.current?.focus();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const query = draft.trim();
    if (!query || isRunning || credits?.remainingMonthlyCredits === 0) return;
    setDraft("");
    await onSend(query);
  };

  return (
    <Page data-chat-surface="conversation">
      <div data-aurora aria-hidden="true"><HomeBrandAurora /></div>
      <Layout>

        <Chat>
          <ChatHeader>
            <HeaderRow>
              <div>
                <Title>여행을 같이 짜볼까요?</Title>
                <Subtitle>
                  조건을 말해 주시면, 사진과 장소를 보며 함께 여행을 만들어 가요.
                </Subtitle>
              </div>
              <HeaderActions ref={historyRef}>
                <HeaderButton type="button" onClick={() => { setDrawerPinned(false); onSelectConversation(null); }}>
                  새 대화
                </HeaderButton>
                <HeaderButton
                  type="button"
                  $active={drawerPinned}
                  aria-expanded={drawerPinned}
                  aria-controls="journey-history-panel"
                  onClick={() => setDrawerPinned((v) => !v)}
                >
                  지난 대화{explorations.length > 0 ? ` ${explorations.length}` : ""}
                  <span aria-hidden="true">{drawerPinned ? "▴" : "▾"}</span>
                </HeaderButton>
                {drawerPinned && (
                  <HistoryPanel id="journey-history-panel" role="dialog" aria-label="지난 여정 대화">
                    {explorations.length === 0 ? (
                      <HistoryEmpty>아직 지난 대화가 없어요.</HistoryEmpty>
                    ) : (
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
                          </ConversationButton>
                          {onDeleteConversation && (
                            <ConversationDeleteButton
                              type="button"
                              className="conv-delete"
                              aria-label={`${conversation.title} 대화 삭제`}
                              onClick={(event) => {
                                event.stopPropagation();
                                if (
                                  window.confirm(
                                    "이 대화를 삭제할까요? 되돌릴 수 없어요.",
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
                    )}
                  </HistoryPanel>
                )}
              </HeaderActions>
            </HeaderRow>
          </ChatHeader>

          <Transcript aria-live="polite">
            {hasOlderTurns && (
              <LoadOlderButton
                type="button"
                disabled={loadingOlder}
                onClick={onLoadOlder}
              >
                {loadingOlder ? "불러오는 중…" : "이전 대화 더 보기"}
              </LoadOlderButton>
            )}
            {!activeExplorationId && !pendingQuery && (
              <Empty data-message-role="assistant">
                <EmptyIcon aria-hidden>🏛️</EmptyIcon>
                <h2>어떤 여행을 함께 만들어 볼까요?</h2>
                <p>
                  장소, 분위기, 이동 시간처럼 원하는 조건을 편하게 말해 주세요.
                </p>
                <SuggestionRow>
                  {[
                    "비 오는 날 조용한 서울 한옥 산책",
                    "아이와 함께 가기 좋은 경주 한옥 여행",
                    "전주에서 하루 동안 걷는 한옥·전통시장 여행",
                  ].map((suggestion) => (
                    <Suggestion
                      key={suggestion}
                      type="button"
                      onClick={() => void onSend(suggestion)}
                    >
                      {suggestion}
                    </Suggestion>
                  ))}
                </SuggestionRow>
              </Empty>
            )}
            {loading && activeExplorationId && (
              <Empty>대화를 불러오는 중이에요.</Empty>
            )}
            {turns.map((turn) => (
              <div key={turn.turnId}>
                <MessageGroup $user>
                  <Bubble $user>{turn.query}</Bubble>
                </MessageGroup>
                <MessageGroup data-message-role="assistant">
                  <AssistantResponse
                    turn={turn}
                    onAnswerClarification={(label, answer) =>
                      void onSend(label, answer)
                    }
                    onQuickSend={(query) => void onSend(query)}
                    onEditNeedState={(label) => {
                      setDraft(`${label.replace(/^지역: /, "")} 말고 `);
                      inputRef.current?.focus();
                    }}
                    onReaction={onReaction}
                    fresh={freshTurnId === turn.turnId}
                    explorationId={activeExplorationId}
                  />
                </MessageGroup>
              </div>
            ))}
            {progress?.finished &&
              (progress.steps.length > 0 || turns.length === 0) && (
                <MessageGroup data-message-role="assistant">
                  <JourneyProgressTimeline
                    progress={progress}
                    onToggle={onToggleProgress}
                  />
                </MessageGroup>
              )}
            {pendingQuery && (
              <MessageGroup $user>
                <Bubble $user>{pendingQuery}</Bubble>
              </MessageGroup>
            )}
            {(isRunning || Boolean(pendingQuery)) && (
              <MessageGroup data-message-role="assistant">
                <SearchingCard>
                  <div className="scene"><HanokMarketScene /></div>
                  <div className="status">
                  <SearchingTitle>
                    <span className="live" aria-hidden="true" />
                    <span>여정을 고르고 있어요</span>
                    <ElapsedTime />
                  </SearchingTitle>
                  {activeProgress ? (
                    <SearchingTimelineArea>
                      <JourneyProgressTimeline progress={activeProgress} hideBubble />
                    </SearchingTimelineArea>
                  ) : (
                    <SearchingHint>{getPreparingCopy()}</SearchingHint>
                  )}
                  </div>
                </SearchingCard>
              </MessageGroup>
            )}
          </Transcript>

          <ComposerArea>
            <ComposerInner>
              {error && <ComposerError role="alert">{error}</ComposerError>}
              {(activeExplorationId || pendingQuery) && (
              <ComposerChipsRow aria-label="추천 질문 키워드">
                {DEFAULT_SUGGESTED_KEYWORDS.slice(0, 3).map((keyword) => (
                  <QuickChipButton
                    key={keyword}
                    type="button"
                    onClick={() => handleChipClick(keyword)}
                  >
                    {keyword}
                  </QuickChipButton>
                ))}
              </ComposerChipsRow>
              )}

              <ComposerWrapper
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  e.currentTarget.style.setProperty(
                    "--mouse-x",
                    `${e.clientX - rect.left}px`,
                  );
                  e.currentTarget.style.setProperty(
                    "--mouse-y",
                    `${e.clientY - rect.top}px`,
                  );
                  e.currentTarget.style.setProperty("--mouse-active", "1");
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.setProperty("--mouse-active", "0");
                }}
              >
                <Composer onSubmit={submit}>
                  <Input
                    ref={inputRef}
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    placeholder="여행 조건을 이어서 물어보세요"
                    aria-label="여행 질문"
                    disabled={
                      isRunning || credits?.remainingMonthlyCredits === 0
                    }
                  />
                  {cancelable ? (
                    <SendButton type="button" onClick={() => void onCancel()}>
                      취소
                    </SendButton>
                  ) : (
                    <SendButton
                      type="submit"
                      disabled={!draft.trim() || isRunning}
                    >
                      보내기
                    </SendButton>
                  )}
                </Composer>
              </ComposerWrapper>
              <ComposerNotice>
                {!creditsLoading && credits && (
                  <CreditNotice
                    $exhausted={credits.remainingMonthlyCredits === 0 || credits.remainingDailyCredits === 0}
                  >
                    {creditNoticeText(credits)}
                  </CreditNotice>
                )}
                {!creditsLoading && creditsUnavailable && (
                  <CreditNotice $exhausted={false}>
                    추천 횟수를 확인할 수 없어요.
                  </CreditNotice>
                )}
                <span>AI 응답은 참고용 정보이며 실제 장소 상황과 다를 수 있어요.</span>
              </ComposerNotice>
            </ComposerInner>
          </ComposerArea>
        </Chat>
      </Layout>
    </Page>
  );
}
