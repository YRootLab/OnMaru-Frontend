"use client";

import JourneySnow from "./JourneySnow";
import { FormEvent, useEffect, useId, useRef, useState } from "react";
import { buildBackendKakaoLoginUrl } from "@/features/auth/api/kakaoAuth";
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
import { useAuthSessionStore } from "@/features/auth/store/useAuthSessionStore";
import { useBookmarkSync } from "@/features/map/hooks/useBookmarkStore";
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
} from "../domain/journeyStepCopy";
import JourneyProgressTimeline from "./JourneyProgressTimeline";
import HanokMarketScene from "./HanokMarketScene";
import JourneyStoryResult from "./JourneyStoryResult";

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
  historyFailed?: boolean;
  onRetryHistory?: () => Promise<void>;
  error: string | null;
  onSelectConversation: (explorationId: string | null) => void;
  onDeleteConversation?: (explorationId: string) => void;
  onLoadOlder: () => void;
  onSend: (
    query: string,
    clarificationAnswer?: ClarificationAnswer,
  ) => Promise<void | boolean>;
  onCancel: () => Promise<void>;
  /** 턴에 대한 내용 없는 사용자 반응을 알린다(issue #475). 실패해도 UI에는 영향이 없다. */
  onReaction?: (turnId: string, type: JourneyReactionType) => void;
  credits?: {
    unlimited?: boolean;
  remainingMonthlyCredits: number;
    monthlyLimit?: number;
    usedMonthlyCredits?: number;
    nextResetDate: string;
    dailyLimit?: number | null;
    remainingDailyCredits?: number | null;
    dailyResetAt?: string | null;
  } | null;
  creditsLoading?: boolean;
  creditsUnavailable?: boolean;
};

const Page = styled.main`
  min-height: 100dvh;
  padding: 68px 20px 24px;
  background-color: #f8f8f7;
  background-image: linear-gradient(to bottom, transparent, #f8f8f7), linear-gradient(115deg, #e7fbf3, #fffbea 42%, #f5edff);
  background-size: 100% 330px;
  background-repeat: no-repeat;
  color: #202124;

  [data-theme="dark"] & {
    background: ${surface.dark.app};
    color: #f5f5f5;
  }

  @media (max-width: 720px) {
    min-height: 0;
    padding: 0 0 calc(76px + env(safe-area-inset-bottom));
  }
`;

const Layout = styled.div`
  width: min(calc(100% - 40px), 1140px);
  min-height: calc(100dvh - 92px);
  margin: 0 auto;
  display: grid;
  grid-template-columns: 68px minmax(0, 1fr);
  overflow: visible;
  position: relative;
  border: 1px solid #e5e5e3;
  border-radius: 24px;
  background: #fff;
  box-shadow: 0 18px 56px rgba(25, 25, 25, 0.08);

  [data-theme="dark"] & {
    background: ${surface.dark.card};
    border-color: rgba(255, 255, 255, 0.08);
    box-shadow: 0 18px 56px rgba(0, 0, 0, 0.4);
  }

  @media (max-width: 720px) {
    width: 100%;
    grid-template-columns: 1fr;
    min-height: max(320px, calc(100dvh - 158px - env(safe-area-inset-bottom)));
    grid-template-rows: auto 1fr;
    & > aside[data-empty="true"] { display: none; }
    & > section { grid-row: 2; }
    & [data-drawer] { display: flex; align-items: center; gap: 8px; }
    & [data-drawer] > [role="status"] { padding: 0; white-space: nowrap; }
    & [data-drawer] > [role="status"] button { display: inline !important; margin: 0 0 0 8px !important; }
    border-radius: 0;
    border-inline: 0;
  }
`;

/** 데스크톱: 얇은 레일 + 클릭 시 미끄러져 나오는 대화 목록 패널. 모바일: 가로 목록. */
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
    position: sticky;
    align-self: start;
    top: 68px;
    height: calc(100dvh - 92px);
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
        visibility 220ms,
        opacity 220ms cubic-bezier(0.22, 1, 0.36, 1),
        transform 260ms cubic-bezier(0.22, 1, 0.36, 1);
    }
    &[data-open="false"] > [data-drawer] { visibility: hidden; }
    &[data-open="true"] > [data-drawer] {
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
    border-color: rgba(255, 138, 61, 0.35);
  }
  button[data-primary] {
    background: #ff8a3d;
    border-color: #ff8a3d;
    color: #252322;
  }
  button[data-primary]:hover {
    background: #ff9a57;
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

const EmptyHistory = styled.p`
  margin: 18px 16px;
  font-size: 14px;
  line-height: 1.65;
  color: #595754;
  [data-theme="dark"] & { color: #ccc; }
`;

const NewChatButton = styled.button`
  display: none;
  border: 1px solid #dedad5;
  background: transparent;
  color: inherit;
  border-radius: 10px;
  font: inherit;
  cursor: pointer;
  @media (max-width: 720px) { display: block; }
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
  unlimited?: boolean;
  remainingMonthlyCredits: number;
  monthlyLimit?: number;
  nextResetDate: string;
  dailyLimit?: number | null;
  remainingDailyCredits?: number | null;
  dailyResetAt?: string | null;
}): string {
  if (credits.unlimited) return "개발자 테스트 · 추천 횟수 제한 없음";
  if (credits.remainingMonthlyCredits === 0)
    return "이번 달 추천 횟수를 모두 사용했어요. 초기화 후 다시 이용할 수 있어요.";
  const monthly = `이번 달 ${credits.remainingMonthlyCredits}/${credits.monthlyLimit ?? credits.remainingMonthlyCredits}회`;
  if (credits.dailyLimit == null || credits.remainingDailyCredits == null)
    return `${monthly} 남음 · ${credits.nextResetDate} 초기화`;
  if (credits.remainingDailyCredits === 0) {
    const at = credits.dailyResetAt ? new Date(credits.dailyResetAt) : null;
    const when =
      at && Number.isFinite(at.getTime())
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
  const repeats =
    !preview ||
    (title.length > 0 &&
      normalize(preview).startsWith(
        title.slice(0, Math.max(1, title.length - 1)),
      ));
  if (!repeats) return `최근 질문 · ${preview}`;
  const status =
    conversation.latestRunStatus === "COMPLETED"
      ? "추천 완료"
      : conversation.latestRunStatus === "FAILED"
        ? "추천 실패"
        : conversation.latestRunStatus
          ? "추천 중"
          : "여정 대화";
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
  return new Date(iso).toLocaleDateString("ko-KR", {
    month: "long",
    day: "numeric",
  });
}

const ConversationTitle = styled.span`
  display: block;
  overflow: hidden;
  font-size: 14px;
  font-weight: 700;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  grid-template-rows: auto 1fr auto;
  min-width: 0;
  min-height: 0;
  background:
    radial-gradient(ellipse 65% 420px at 0 0, #e2faf1, transparent),
    radial-gradient(ellipse 62% 390px at 96% 0, #f1e9ff, transparent),
    radial-gradient(ellipse 60% 380px at 40% 70px, #fff9dd, transparent),
    #fff;
  border-radius: 0 24px 24px 0;
  overflow: clip;

  [data-theme="dark"] & {
    background: ${surface.dark.app};
  }

  @media (max-width: 720px) {
    border-radius: 0;
  }
`;

const ChatHeader = styled.header`
  padding: 16px 24px 14px;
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
  [data-current-question] { scroll-margin-top: 90px; }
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
  box-shadow: 0 1px 3px #22213608, inset 0 0 0 1px #33304616;
  padding: 10px 15px;
  border-radius: ${({ $user }) => ($user ? "18px 18px 4px 18px" : "18px 18px 18px 4px")};
  background: ${({ $user }) => ($user ? "rgba(255,255,255,.88)" : "#f1f1ef")};
  color: ${({ $user }) => ($user ? "#242329" : "#242424")};
  font-size: 15px;
  line-height: 1.65;
  white-space: pre-wrap;

  [data-theme="dark"] & {
    background: ${({ $user }) => ($user ? "#36363e" : surface.dark.card)};
    color: ${({ $user }) => ($user ? "#fff" : "#f5f5f5")};
  }
`;

const Trail = styled.svg`
  width: 112px;
  color: #ff8a3d;
  fill: #ff8a3d;
  @media (prefers-reduced-motion: no-preference) {
    g > g { animation: paw-print 3.6s ease-out infinite both; }
    @keyframes paw-print {
      0%, 85%, 100% { opacity: 0; transform: scale(.65); }
      5% { opacity: 1; transform: scale(1.12); }
      10%, 42% { opacity: 1; transform: scale(1); }
    }
  }
`;

const SearchingCard = styled.div`
  display: grid;
  grid-template-columns: minmax(0, 46%) minmax(0, 1fr);
  align-items: center;
  gap: 24px;
  width: min(660px, 100%);
  padding: 4px 12px 4px 0;

  &[data-finished="false"] {
    align-items: start;
    margin: clamp(20px, 7vh, 76px) auto 32px;
    width: min(680px, 100%);
    padding-inline: 0;
    .scene {
      border: none;
      border-radius: 50% 50% 18px 18px / 70% 70% 18px 18px;
      box-shadow: 0 12px 24px -16px #62462c50;
    }
    @media (max-width: 560px) {
      display: flex;
      align-items: center;
      flex-direction: column;
      gap: 18px;
      .scene { width: min(232px, 82%); aspect-ratio: 3 / 2; }
      .status { justify-items: center; text-align: center; }
    }
  }
  .scene {
    min-width: 0;
    border: 1px solid #0000000a;
    border-radius: 15px;
    overflow: hidden;
  }
  &[data-finished="true"] {
    grid-template-columns: 72px minmax(0, 1fr);
    gap: 16px;
    margin-bottom: 16px;
    .scene { aspect-ratio: 1; }
    .scene > div { height: 100%; }
    && .scene .oni { width: 36px; height: 48px; left: calc(50% - 18px); }
  }
  .status {
    display: grid;
    gap: 6px;
    min-width: 0;
  }

  [data-theme="dark"] & {
    .scene {
      border-color: rgba(255, 255, 255, 0.12);
    }
  }

  @media (max-width: 560px) {
    grid-template-columns: minmax(88px, 31%) minmax(0, 1fr);
    gap: 14px;
    width: 100%;
    .scene { aspect-ratio: 1; }
    .scene > div { height: 100%; }

    padding: 0;
    .status {
      padding: 0 4px;
    }
  }
`;

const SearchingHint = styled.p`
  margin: 0;
  color: #57545d;
  font-size: 14px;
  line-height: 1.55;
  [data-theme="dark"] & { color: #ffb58c; }
`;

const SearchingTitle = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #1f1d1a;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.4;
  word-break: keep-all;
  [data-theme="dark"] & { color: #fafafa; }
`;

const SearchingTimelineArea = styled.div`
  padding: 0;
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
    color: #ff8a3d;
  }

  &.saved {
    background: #ff8a3d;
    color: #fff;
  }

  [data-theme="dark"] & {
    border-color: rgba(255, 255, 255, 0.15);
    background: rgba(32, 32, 32, 0.85);
    color: #f5f5f5;

    &:hover {
      background: ${surface.dark.elevated};
      color: #ff8a3d;
    }

    &.saved {
      background: #ff8a3d;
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

const AnswerFooter = styled.footer`
  width: fit-content;
  max-width: 100%;
  font-size: 15px;
  line-height: 1.6;
`;

const NarrativeText = styled.div`
  white-space: pre-wrap;
`;

const ActionRow = styled.div`
  display: inline-flex;
  align-items: center;
  gap: 4px;
  color: #55555a;
  font-size: 14px;
  [data-theme="dark"] & { color: #dadada; }
`;

const ActionIconButton = styled.button<{ $active?: boolean }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid ${({ $active }) => ($active ? "#ff8a3d" : "transparent")};
  background: ${({ $active }) => ($active ? "#FFF1E8" : "transparent")};
  color: ${({ $active }) => ($active ? "#ff8a3d" : "#737373")};
  cursor: pointer;
  transition: all 0.15s ease;
  position: relative;

  &:hover {
    background: ${({ $active }) => ($active ? "#FFF1E8" : "#f0f0ee")};
    color: #1a1a1a;
  }

  [data-theme="dark"] & {
    border-color: ${({ $active }) => ($active ? "#ff8a3d" : "transparent")};
    background: ${({ $active }) => ($active ? "rgba(255, 106, 16, 0.16)" : "transparent")};
    color: ${({ $active }) => ($active ? "#ff8a3d" : "rgba(216, 229, 255, 0.6)")};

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
  margin: 0 auto;
  min-height: 100%;
  box-sizing: border-box;
  padding: 18px 8px;
  word-break: keep-all;
  text-wrap: balance;
  [data-theme="dark"] & p { color: #bfc3ca; }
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
  width: clamp(160px, 20vw, 184px);
  margin-bottom: 18px;
  border-radius: 60px 60px 14px 14px;
  overflow: hidden;
  && .oni { width: 40%; height: auto; aspect-ratio: 3 / 4; left: 30%; }
  @media (max-height: 700px) { width: 124px; margin-bottom: 10px; }
`;

const SuggestionRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 18px;
`;

const Suggestion = styled.button`
  padding: 10px 15px;
  min-height: 42px;
  border: 1px solid #ece6df;
  border-radius: 999px;
  background: #fffcf8;
  color: #463328;
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background 150ms, transform 150ms;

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
  position: sticky;
  bottom: 0;
  z-index: 4;
  @media (max-width: 720px) { bottom: calc(76px + env(safe-area-inset-bottom)); }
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
  margin: 0 12px;
  color: #a63813;
  font-size: 14px;
  line-height: 1.5;
  word-break: keep-all;
  [data-theme="dark"] & { color: #ffb898; }
`;

const LoginAction = styled.button`
  display: inline-flex;
  align-items: center;
  gap: 6px;
  flex: none;
  height: 40px;
  padding: 0 15px;
  border: 0;
  border-radius: 24px;
  background: #fee500;
  color: #191919;
  font: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  &:hover { background: #f5dc00; }
  &:focus-visible { outline: 2px solid #555; outline-offset: 2px; }
  @media(max-width: 420px) { padding: 0 10px; font-size: 13px; }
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
  [data-theme="dark"] & { color: ${({ $exhausted }) => ($exhausted ? "#ffce9f" : "inherit")}; }
  color: ${({ $exhausted }) => ($exhausted ? "#494751" : "inherit")};
  font-weight: ${({ $exhausted }) => ($exhausted ? 600 : 500)};
`;

const QuickChipsRow = styled.div`
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 2px 2px 4px;
  margin-bottom: 12px;
  scrollbar-width: none;
  min-width: 0;

  &::-webkit-scrollbar {
    display: none;
  }
`;

// 입력창 위 추천 칩 행: 가로 스크롤바가 숨겨져 데스크톱에서 넘길 수 없으므로
// 줄바꿈으로 모든 칩이 항상 보이게 한다.
const DraftHint = styled.span`
  font-size: 13px;
  line-height: 36px;
  color: #62656c;
  [data-theme="dark"] & { color: #bfc3ca; }
`;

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
  padding: 7px 14px;
  border: 1px solid #e5e5e3;
  border-radius: 999px;
  background: #fff;
  color: #242424;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  flex-shrink: 0;
  cursor: pointer;
  transition: all 0.15s ease;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);

  &:hover {
    background: #f8f8f7;
    border-color: #dcdcd9;
    transform: translateY(-1px);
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

const Composer = styled.form`
  position: relative;
  width: 100%;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 6px 8px 6px 22px;
  box-sizing: border-box;
  border-radius: 9999px;
  background: #fff;
  border: 1px solid #e4e3e0;
  box-shadow: 0 4px 16px rgba(41, 33, 20, 0.07);
  transition: border-color 180ms ease, box-shadow 180ms ease;

  &:hover { border-color: #c7c5c0; }
  &:focus-within {
    border-color: #95a5b6;
    box-shadow: 0 4px 18px #22354814, 0 0 0 3px #849bb51a;
  }
  [data-theme="dark"] & {
    background: ${surface.dark.elevated};
    border-color: rgba(255,255,255,.2);
    box-shadow: none;
    &:focus-within { border-color: #a4b6ca; }
  }

  @media (max-width: 640px) {
    padding: 5px 6px 5px 16px;
    gap: 8px;
  }
`;

const ComposerNotice = styled.p`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 4px 20px;
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: #676971;
  padding-inline: 16px;
  word-break: keep-all;
  text-wrap: balance;
  & > :only-child { margin-inline: auto; }
  @media (max-width: 820px) {
    flex-direction: column;
    align-items: center;
    text-align: center;
    padding-inline: 4px;
    gap: 3px;
  }

  [data-theme="dark"] & {
    color: #bfc3ca;
  }
`;

const Input = styled.input`
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  outline: none;
  caret-color: #ff8a3d;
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
    caret-color: #ff8a3d;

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
  background: #ff8a3d;
  color: #252322;
  font: inherit;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
  box-sizing: border-box;
  cursor: pointer;
  box-shadow: none;
  transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);

  &:hover:not(:disabled) {
    background: #ff9a57;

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
    background: #ff8a3d;

    &:hover:not(:disabled) {
      background: #ff9a57;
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

const FailureNotice = styled.div`
  max-width: min(100%, 580px);
  padding: 4px 0;
  font-size: 15px;
  line-height: 1.6;
  overflow-wrap: anywhere;
  & > div { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 12px; }
  button { min-height: 40px; }
  button:first-child { background: #ff8b40; border-color: transparent; color: #241d18; }
  button:first-child:hover { background: #ff9f61; }
  button:disabled { opacity: .5; cursor: not-allowed; }
  details { margin-top: 10px; font-size: 12px; opacity: .8; }
  summary { cursor: pointer; width: fit-content; }
`;

function AssistantResponse({
  recovery,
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
  recovery?: { retry: () => void; edit: () => void; blocked: boolean };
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
    const reason = response.error?.code || response.degradedReason;
    return (
      <FailureNotice>
        <p role="status">{getErrorCopy(reason)}</p>
        {recovery && (
          <div>
            <QuickChipButton type="button" disabled={recovery.blocked} onClick={recovery.retry}>
              다시 시도
            </QuickChipButton>
            <QuickChipButton type="button" onClick={recovery.edit}>질문 수정</QuickChipButton>
          </div>
        )}
        {requestId && <details><summary>문의용 요청 번호</summary><code>{requestId}</code></details>}
      </FailureNotice>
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
  const storyLead = genericSummary
    ? `말씀하신 분위기에 맞는 곳 ${places.length}곳을 골라 봤어요. 왜 골랐는지와 함께 차례로 소개할게요.`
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

  const footer = (
      <AnswerFooter>
        {needStateLabels.length > 0 && (
          <NeedStateBlock aria-label="이해한 조건">
            <NeedStateLabel>이해한 조건 · 눌러서 수정</NeedStateLabel>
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
        {evidenceSources.length > 0 && (
          <Source>추천 근거: {evidenceSources.join(", ")}</Source>
        )}
        <ActionRow>
          {feedback ? (
            <span role="status">의견 고마워요!</span>
          ) : (
            <>
              <span>도움이 됐나요?</span>
              <ActionIconButton type="button" aria-label="도움이 되었어요" title="좋아요"
                onClick={() => { setFeedback("up"); react("LIKE"); }}>
                <HugeiconsIcon icon={ThumbsUpIcon} size={16} />
              </ActionIconButton>
              <ActionIconButton type="button" aria-label="아쉬워요" title="아쉬워요"
                onClick={() => { setFeedback("down"); react("DISLIKE"); }}>
                <HugeiconsIcon icon={ThumbsDownIcon} size={16} />
              </ActionIconButton>
            </>
          )}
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
      </AnswerFooter>
  );

  return (
    <ResponseContainer>
      {/* 사진과 글 형식의 추천 이야기: 리드 문장이 흘러나온 뒤 장소 챕터가 차례로 드러난다. */}
      {places.length > 0 ? (
        <JourneyStoryResult
          footer={footer}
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
        <><NarrativeText>{textSummary}</NarrativeText>{footer}</>
      )}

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
  const [draft, setDraft] = useState("");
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
  const inputRef = useRef<HTMLInputElement>(null);
  const sendingRef = useRef(false);
  const [retrying, setRetrying] = useState(false);
  const guest = useAuthSessionStore((state) => state.user === null);
  const needsLogin = guest || error === "로그인이 필요해요.";
  const lastQuestion = useRef("");
  const transcript = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!pendingQuery) return;
    const box = transcript.current;
    const question = box?.querySelector<HTMLElement>("[data-current-question]");
    question?.scrollIntoView?.({ block: "start", behavior: "instant" });
  }, [pendingQuery]);
  useEffect(() => {
    if (pendingQuery) lastQuestion.current = pendingQuery;
    else if (error && lastQuestion.current) {
      const question = lastQuestion.current;
      setDraft(current => current || question);
      lastQuestion.current = "";
    } else lastQuestion.current = "";
  }, [pendingQuery, error]);
  useEffect(() => {
    try {
      const key = "journey:login:" + window.location.pathname;
      const saved = sessionStorage.getItem(key) ?? sessionStorage.getItem("journey:home-draft");
      sessionStorage.removeItem("journey:home-draft");
      sessionStorage.removeItem(key);
      if (saved) {
        const { text, expires } = JSON.parse(saved);
        if (typeof text === "string" && expires > Date.now()) setDraft(text);
      }
    } catch { /* Private browsing may block storage. */ }
  }, []);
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

  const restoring = Boolean(loading && activeExplorationId && !isSending && !turns.length);
  const waiting = restoring || isSending;
  const renderSearch = (finished: boolean) => {
    const timeline = restoring ? null : activeProgress;
    return (
      <SearchingCard data-finished={finished}>
        <div className="scene">
          <HanokMarketScene finished={finished} stage={timeline?.steps.find((step) => step.state === "active")?.stage} />
        </div>
        <div className="status">
          {!finished && (
            <Trail aria-hidden="true" viewBox="0 0 120 24">
              <path d="M4 18 Q30 -3 58 12 T111 9" fill="none" stroke="currentColor" strokeDasharray="2 5" strokeLinecap="round" />
              {[ [13,13], [32,6], [52,9], [71,17], [90,17], [109,10] ].map(([x,y], i) => (
                <g key={x} transform={`translate(${x} ${y}) rotate(${i % 2 ? 65 : 105})`}>
                  <g style={{ animationDelay: `${i * 320}ms` }}>
                    <ellipse rx="3" ry="2.3" cy="1.5" />
                    <circle cx="-3" cy="-1.6" r="1.1" /><circle cy="-3" r="1.2" /><circle cx="3" cy="-1.6" r="1.1" />
                  </g>
                </g>
              ))}
            </Trail>
          )}
          <SearchingTitle>
            <span>{finished ? "온이가 살펴본 여정이에요" : restoring ? "지난 여정을 펼치고 있어요" : "온이와 친구들이 골목을 둘러보고 있어요"}</span>
          </SearchingTitle>
          {timeline ? (
            <SearchingTimelineArea>
              <JourneyProgressTimeline progress={timeline} onToggle={onToggleProgress} />
            </SearchingTimelineArea>
          ) : (
            <SearchingHint role="status">
              {restoring ? "대화를 이어갈 수 있게 준비하고 있어요." : progress?.finished ? "추천 내용을 펼치고 있어요." : "말씀하신 여행 조건을 읽고 있어요."}
            </SearchingHint>
          )}
        </div>
      </SearchingCard>
    );
  };

  const handleChipClick = (keyword: string) => {
    setDraft(keyword);
    inputRef.current?.focus();
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (needsLogin) {
      const path = window.location.pathname;
      try {
        sessionStorage.setItem("journey:login:" + path,
          JSON.stringify({ text: draft, expires: Date.now() + 600000 }));
      } catch { /* Login still works without storage. */ }
      window.location.assign(buildBackendKakaoLoginUrl(path));
      return;
    }
    await sendQuestion(draft.trim());
  };

  const sendQuestion = async (query: string, retry = false) => {
    if (
      !query ||
      waiting ||
      sendingRef.current ||
      credits?.remainingDailyCredits === 0 ||
      credits?.remainingMonthlyCredits === 0
    )
      return;
    sendingRef.current = true;
    if (!retry) setDraft("");
    try {
      if ((await onSend(query)) === false) setDraft(current => current || query);
    } finally {
      sendingRef.current = false;
    }
  };

  return (
    <Page data-chat-surface="conversation">
      <Layout>
        <Sidebar ref={sidebar} data-empty={!explorations.length && (guest || !historyFailed)} aria-label="여정 대화 목록" data-open={drawerPinned}>
          <Rail>
            <button
              type="button"
              data-primary
              aria-label="새 대화"
              title="새 대화"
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
              aria-label={drawerPinned ? "대화 목록 닫기" : "대화 목록 열기"}
              aria-expanded={drawerPinned}
              title="대화 목록"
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
            <DrawerHeading>지난 여정 대화</DrawerHeading>
            <NewChatButton
              type="button"
              onClick={() => {
                setDrawerPinned(false);
                onSelectConversation(null);
              }}
            >
              새 대화
            </NewChatButton>
            {guest ? (
              <EmptyHistory>로그인하면 지난 여정을 볼 수 있어요.</EmptyHistory>
            ) : historyFailed ? (
              <EmptyHistory role="status">
                대화 목록을 불러오지 못했어요.
                <button type="button" disabled={retrying} style={{display:"block",marginTop:8,color:"inherit",textDecoration:"underline",cursor:"pointer"}}
                  onClick={async () => {
                    setRetrying(true);
                    try { await onRetryHistory?.(); } catch { /* Keep retry available. */ }
                    finally { setRetrying(false); }
                  }}>
                  {retrying ? "불러오는 중…" : "다시 시도"}
                </button>
              </EmptyHistory>
            ) : !explorations.length && (
              <EmptyHistory role="status">
                {loading ? "대화를 불러오고 있어요." : "첫 질문을 보내면 여기에 대화가 남아요."}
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
                      {conversationSubtitle(conversation)}
                    </ConversationMeta>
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
          </div>
        </Sidebar>

        <Chat>
          <ChatHeader>
            <Title>여행을 같이 짜볼까요?</Title>
            <Subtitle>
              조건을 말해 주시면, 사진과 장소를 보며 함께 여행을 만들어 가요.
            </Subtitle>
          </ChatHeader>

          <Transcript ref={transcript} aria-live="polite">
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
                <EmptyIcon aria-hidden><HanokMarketScene finished /></EmptyIcon>
                <h2>어디로 떠나고 싶으세요?</h2>
                <p>
                  가고 싶은 지역이나 원하는 분위기를 알려주세요.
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
                      onClick={() => needsLogin ? handleChipClick(suggestion) : void onSend(suggestion)}
                    >
                      {suggestion}
                    </Suggestion>
                  ))}
                </SuggestionRow>
              </Empty>
            )}
            {restoring && renderSearch(false)}
            {turns.map((turn) => (
              <div key={turn.turnId}>
                <MessageGroup $user>
                  <Bubble $user>{turn.query}</Bubble>
                </MessageGroup>
                <MessageGroup data-message-role="assistant">
                  {turn.response.status !== "FAILED" && freshTurnId === turn.turnId && progress && <JourneyProgressTimeline progress={progress} />}
                  <AssistantResponse
                    turn={turn}
                    recovery={turn === lastTurnForFresh && !needsLogin && !waiting && !loading ? {
                      retry: () => void sendQuestion(turn.query.trim(), true),
                      edit: () => handleChipClick(turn.query),
                      blocked: credits?.remainingDailyCredits === 0 || credits?.remainingMonthlyCredits === 0,
                    } : undefined}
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
                {renderSearch(false)}
              </MessageGroup>
            )}
          </Transcript>

          <ComposerArea>
            <ComposerInner>
              {error && !needsLogin && <ComposerError role="alert">{error}</ComposerError>}
              {waiting && !needsLogin && credits?.remainingMonthlyCredits !== 0 && credits?.remainingDailyCredits !== 0 && (
                <ComposerChipsRow aria-label="다음 질문 미리 쓰기">
                  {draft.trim() ? (
                    <DraftHint role="status">대화가 준비되면 직접 보내주세요.</DraftHint>
                  ) : (
                    ["걸어서 갈 수 있는 곳만 보여줘", "근처에서 차 마실 곳도 찾아줘"].map(question => (
                      <QuickChipButton key={question} type="button" onClick={() => handleChipClick(question)}>
                        {question}
                      </QuickChipButton>
                    ))
                  )}
                </ComposerChipsRow>
              )}
              {activeExplorationId && !waiting && !needsLogin && (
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

              <Composer onSubmit={submit}>
                <JourneySnow rim />
                <Input
                  ref={inputRef}
                  value={draft}
                  onChange={(event) => setDraft(event.target.value)}
                  placeholder={waiting ? "다음 질문을 미리 적어두세요" : activeExplorationId ? "여행 조건을 이어서 물어보세요" : "어떤 여행을 원하세요?"}
                  aria-label="여행 질문"
                  disabled={
                    credits?.remainingMonthlyCredits === 0
                  }
                />
                {needsLogin ? (
                  <LoginAction type="submit">
                    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                      <path fill="currentColor" d="M8 1.5C3.9 1.5.6 4 .6 7.1c0 2 1.4 3.8 3.6 4.8l-.9 3 3.5-2.2 1.2.1c4.1 0 7.4-2.5 7.4-5.7S12.1 1.5 8 1.5Z"/>
                    </svg>
                    카카오 로그인
                  </LoginAction>
                ) : cancelable ? (
                  <SendButton type="button" onClick={() => void onCancel()}>
                    취소
                  </SendButton>
                ) : (
                  <SendButton
                    type="submit"
                    disabled={!draft.trim() || waiting || credits?.remainingMonthlyCredits === 0 || credits?.remainingDailyCredits === 0}
                  >
                    {error && draft.trim() ? "다시 보내기" : "보내기"}
                  </SendButton>
                )}
              </Composer>

              <ComposerNotice>
                {needsLogin && <span role="status">로그인 후 질문을 보낼 수 있어요.</span>}
                {!needsLogin && !creditsLoading && credits && (
                  <CreditNotice
                    $exhausted={
                      credits.remainingMonthlyCredits === 0 ||
                      credits.remainingDailyCredits === 0
                    }
                  >
                    {creditNoticeText(credits)}
                  </CreditNotice>
                )}
                {!needsLogin && !creditsLoading && creditsUnavailable && (
                  <CreditNotice $exhausted={false}>
                    추천 횟수를 확인할 수 없어요.
                  </CreditNotice>
                )}
                <span>
                  AI 안내는 실제 장소 상황과 다를 수 있어요.
                </span>
              </ComposerNotice>
            </ComposerInner>
          </ComposerArea>
        </Chat>
      </Layout>
    </Page>
  );
}
