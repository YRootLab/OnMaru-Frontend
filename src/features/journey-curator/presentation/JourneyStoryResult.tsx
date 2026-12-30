"use client";

import { useEffect, useMemo, useState } from "react";
import styled from "@emotion/styled";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, Bookmark01Icon } from "@hugeicons/core-free-icons";
import { useBookmarkStore } from "@/features/map/hooks/useBookmarkStore";
import { EligibleStampCheckInLink } from "@/features/stamp/presentation/StampCheckInLink";
import { useStampEligibilityBatch } from "@/features/stamp/presentation/useStampEligibility";
import type { PlaceResource } from "../types/exploration.types";
import {
  streamJourneyCuration,
  markCurationBusy,
  type CurationPlace,
  type CurationReview,
  type JourneyCuration,
} from "../api/journeyCurationApi";

/**
 * 추천 결과를 "사진과 글" 에디토리얼 이야기로 보여 준다(한옥의 사계 SeasonScrollGuide 형식).
 * 리드 문장은 단어 단위로 흘러나오고, 장소 챕터는 사진 → 글 순서로 차례로 드러난다.
 * transform/opacity만 움직이며, 동작 줄이기 설정에서는 정적으로 보인다.
 */

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const ENTER_MS = 0.6;

const CATEGORY_LABELS: Readonly<Record<string, string>> = {
  HANOK: "한옥",
  HANOK_STAY: "한옥스테이",
  HANOK_CAFE: "한옥 카페",
  HANOK_EXPERIENCE: "한옥 체험",
  HISTORIC_SITE: "역사 유적",
  CULTURE_ART: "문화·예술",
  TRADITIONAL_MARKET: "전통시장",
  TRADITIONAL_FOOD: "전통 음식",
  NATURE_SITE: "자연 명소",
  GARDEN_ECOLOGY: "정원·생태",
  LEISURE_ACTIVITY: "레저·체험",
  LOCAL_SCENE: "동네 풍경",
};

const SHORT_REGIONS: Readonly<Record<string, string>> = {
  서울특별시: "서울",
  부산광역시: "부산",
  대구광역시: "대구",
  인천광역시: "인천",
  광주광역시: "광주",
  대전광역시: "대전",
  울산광역시: "울산",
  세종특별자치시: "세종",
  경기도: "경기",
  강원도: "강원",
  강원특별자치도: "강원",
  충청북도: "충북",
  충청남도: "충남",
  전라북도: "전북",
  전북특별자치도: "전북",
  전라남도: "전남",
  경상북도: "경북",
  경상남도: "경남",
  제주특별자치도: "제주",
};

export function categoryLabel(code: string | null | undefined): string | null {
  if (!code) return null;
  return (
    CATEGORY_LABELS[code.toUpperCase()] ??
    (/^[A-Z_]+$/.test(code) ? null : code)
  );
}

export function shortLocation(
  address: string | null | undefined,
): string | null {
  if (!address) return null;
  const parts = address.trim().split(/\s+/);
  if (parts.length === 0) return null;
  const region = SHORT_REGIONS[parts[0]] ?? parts[0];
  const district = parts.slice(1).find((part) => /(?:시|군|구)$/.test(part));
  return district ? `${region} · ${district}` : region;
}

/** 이유와 소개가 같은 문장으로 시작하면 소개에서 겹치는 앞부분을 덜어 낸다. */
function dedupeSummary(
  reason: string | null,
  summary: string | null | undefined,
): string | null {
  if (!summary) return null;
  const clean = summary.trim();
  if (!reason) return clean;
  const r = reason.trim();
  if (clean === r) return null;
  if (clean.startsWith(r)) return clean.slice(r.length).trim() || null;
  return clean;
}

function mapHref(place: PlaceResource): string {
  const params = new URLSearchParams();
  if (place.ref.id) params.set("id", place.ref.id);
  if (place.title) params.set("title", place.title);
  if (place.location?.latitude != null)
    params.set("lat", String(place.location.latitude));
  if (place.location?.longitude != null)
    params.set("lng", String(place.location.longitude));
  if (place.address) params.set("addr", place.address);
  if (place.image?.url) params.set("image", place.image.url);
  params.set("mode", "info");
  return `/map?${params.toString()}`;
}

/* ---------- 스트리밍 리드 문장 ---------- */

const LeadText = styled.p`
  margin: 0;
  font-size: 18px;
  line-height: 1.75;
  color: #1f1d1a;
  letter-spacing: -0.01em;
  word-break: keep-all;

  [data-theme="dark"] & {
    color: rgba(240, 236, 228, 0.94);
  }
`;

const Caret = styled(motion.span)`
  display: inline-block;
  width: 2px;
  height: 1.05em;
  margin-left: 3px;
  vertical-align: -0.15em;
  background: #ff8a3d;
  border-radius: 1px;
`;

/** 문장을 단어 단위로 흘려 보내 SSE로 답이 써지는 듯한 느낌을 준다. */
export function StreamingLead({
  text,
  onDone,
  animate = true,
}: {
  text: string;
  onDone?: () => void;
  animate?: boolean;
}) {
  const reduce = useReducedMotion() || !animate;
  const words = useMemo(
    () => text.split(/(\s+)/).filter((w) => w.length > 0),
    [text],
  );
  const [shown, setShown] = useState(reduce ? words.length : 0);

  useEffect(() => {
    if (reduce) {
      setShown(words.length);
      onDone?.();
      return;
    }
    setShown(0);
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= words.length) {
        clearInterval(timer);
        onDone?.();
      }
    }, 38);
    return () => clearInterval(timer);
    // onDone은 최초 완료 신호만 필요하다.
  }, [words, reduce]);

  const done = shown >= words.length;
  return (
    <LeadText aria-label={text}>
      <span aria-hidden="true">{words.slice(0, shown).join("")}</span>
      {!done && (
        <Caret
          aria-hidden="true"
          animate={{ opacity: [1, 0.2, 1] }}
          transition={{ duration: 0.9, repeat: Infinity }}
        />
      )}
    </LeadText>
  );
}

/* ---------- 장소 챕터 ---------- */

const Story = styled.div`
  display: grid;
  gap: 28px;
  width: 100%;
  min-width: 0;
  overflow-x: clip;
`;

const PlaceSteps = styled.div`
  display: grid;
  gap: 0;
  min-width: 0;
`;

const Chapter = styled(motion.article, {
  shouldForwardProp: (prop) => prop !== "$flip" && prop !== "$hasImage",
})<{ $flip: boolean; $hasImage: boolean }>`
  display: grid;
  grid-template-columns: ${({ $hasImage }) => ($hasImage ? "minmax(0, 1.05fr) minmax(0, 1fr)" : "minmax(0, 1fr)")};
  column-gap: clamp(20px, 3vw, 40px);
  row-gap: 18px;
  align-items: start;
  width: 100%;
  min-width: 0;
  margin: 0;
  padding: 0 0 36px;
  scroll-margin-top: 96px;

  @media (prefers-reduced-motion: no-preference) {
    [data-arrival="true"] > * {
      animation: journeySectionIn 380ms cubic-bezier(.22,.68,.25,1) backwards;
    }
    [data-arrival="true"] > :nth-child(2) { animation-delay: 65ms; }
    [data-arrival="true"] > :nth-child(3) { animation-delay: 115ms; }
    @keyframes journeySectionIn {
      from { opacity: .12; transform: translateY(6px); }
      to { opacity: 1; transform: none; }
    }
  }
  & [data-text-only] {
    gap: 24px;
    max-width: 860px;
    overflow-wrap: anywhere;
    & > section { gap: 24px; }
    & > section > div { max-width: none; margin-top: 0; gap: 10px; }
    & > section p { line-height: 1.85; text-wrap: pretty; }
    @media (min-width: 961px) {
      & > section:has([data-title]):has([data-reason]) {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.8fr);
        column-gap: 42px;
        align-items: start;
        & > :last-child:not([data-reason]) { grid-column: 1 / -1; }
        & [data-title] p { font-size: 24px; line-height: 1.5; text-wrap: balance; }
      }
    }
  }
  & > [data-chapter-rule] {
    grid-column: 1 / -1;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: baseline;
    gap: 14px;
    padding-top: 18px;
    border-top: 2px solid #1f1d1a;
  }
  & > [data-chapter-rule] .position {
    color: #1f1d1a;
    font-size: clamp(34px, 4vw, 44px);
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.04em;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }
  & > [data-chapter-rule] small {
    margin-left: 3px;
    color: #737378;
    font-size: 15px;
    font-weight: 700;
    letter-spacing: normal;
  }
  [data-theme="dark"] & > [data-chapter-rule] .position { color: #f5f1ea; }
  [data-theme="dark"] & > [data-chapter-rule] small { color: #c8c2ba; }

  /* 사진은 첫 행에 고정한다. order를 쓰면 아래 행(본문·버튼)보다 뒤로 밀린다. */
  & > [data-gallery] {
    grid-row: 2;
    grid-column: ${({ $flip }) => ($flip ? 2 : 1)};
  }
  & > [data-chapter-body] {
    grid-row: 2;
    grid-column: ${({ $flip, $hasImage }) => (!$hasImage ? "1 / -1" : $flip ? 1 : 2)};
  }

  [data-theme='dark'] & > [data-chapter-rule] {
    border-color: rgba(255, 255, 255, 0.18);
    color: rgba(240, 236, 228, 0.7);
  }

  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
    row-gap: 18px;
    padding-bottom: 48px;
    & > [data-gallery],
    & > [data-chapter-body] {
      grid-row: auto;
      grid-column: 1;
    }
  }
`;

const Figure = styled(motion.figure, { shouldForwardProp: (prop) => prop !== "$fallback" })<{ $fallback: boolean }>`
  position: relative;
  margin: 0;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 16px;
  background: ${({ $fallback }) => ($fallback ? "linear-gradient(160deg, #f6efe4 0%, #efe3d2 55%, #e7d6c0 100%)" : "#eee")};

  img {
    width: 100%;
    height: 100%;
    object-fit: ${({ $fallback }) => ($fallback ? "contain" : "cover")};
    padding: ${({ $fallback }) => ($fallback ? "14%" : "0")};
    transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  &:hover img {
    transform: scale(1.035);
  }

  figcaption {
    position: absolute;
    left: 12px;
    bottom: 10px;
    padding: 3px 9px;
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.86);
    color: #55555a;
    font-size: 13px;
  }

  @media (prefers-reduced-motion: reduce) {
    img {
      transition: none;
    }
    &:hover img {
      transform: none;
    }
  }
`;

const Gallery = styled.div`
  display: grid;
  gap: 8px;
  min-width: 0;
`;

const GalleryThumbnails = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  button {
    width: 54px;
    height: 48px;
    padding: 0;
    overflow: hidden;
    border: 2px solid transparent;
    border-radius: 8px;
    background: #f5f5f4;
    cursor: pointer;
  }
  button[aria-pressed='true'] { border-color: #ff8a3d; }
  img { width: 100%; height: 100%; object-fit: cover; }
`;

const EditorialLabel = styled.strong`
  display: block;
  margin-bottom: 10px;
  color: #232120;
  [data-theme="dark"] & { color: #fff; }
  font-size: 14px;
  font-weight: 700;
  letter-spacing: -0.01em;
`;

const EditorialLead = styled(motion.p)`
  margin: 0;
  color: #1f1d1a;
  font-size: 21px;
  font-weight: 650;
  line-height: 1.6;
  letter-spacing: -0.02em;
  word-break: keep-all;
  [data-theme="dark"] & { color: #f5f1ea; }
  @media (max-width: 760px) { font-size: 18px; }
`;

const EditorialText = styled(motion.p)`
  margin: 0;
  color: #2b2925;
  font-size: 17px;
  line-height: 1.85;
  word-break: keep-all;
  [data-theme="dark"] & { color: rgba(240, 236, 228, 0.86); }
  @media (max-width: 760px) { font-size: 16px; }
`;

const Deep = styled.section<{ $split: boolean }>`
  grid-column: 1 / -1;
  display: grid;
  grid-template-columns: ${({ $split }) => ($split ? "minmax(0, 1.55fr) minmax(280px, 1fr)" : "minmax(0, 1fr)")};
  gap: 24px;
  & > aside:only-child {
    grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr));
    position: static;
  }
  align-items: start;
  padding-top: 20px;
  border-top: 1px solid rgba(31, 29, 26, 0.08);
  @media (max-width: 960px) {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
`;

const DeepMain = styled.div`
  display: grid;
  gap: 18px;
  max-width: 68ch;
  min-width: 0;
`;

const DeepAside = styled(motion.aside)`
  display: grid;
  gap: 14px;
  min-width: 0;
  position: sticky;
  top: 96px;
  @media (max-width: 960px) { position: static; }
`;

const VisitGuide = styled.section`
  min-width: 0;
  padding: 2px 20px;
  border: 1px solid rgba(90,65,43,.14);
  border-radius: 14px;
  overflow-wrap: anywhere;
  & > div { padding: 18px 0; }
  & > div + div { border-top: 1px solid rgba(90,65,43,.12); }
  [data-theme="dark"] &,
  [data-theme="dark"] & > div + div { border-color: rgba(255,255,255,.16); }
`;

const WhyBlock = styled.div`
  display: grid;
  gap: 6px;
  margin-top: 6px;
  min-width: 0;
  max-width: 72ch;
`;

const ExperienceList = styled.ul`
  display: grid;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
  li {
    position: relative;
    padding-left: 16px;
    color: #2b2925;
    font-size: 15px;
    line-height: 1.65;
    word-break: keep-all;
  }
  li::before { content: ""; position: absolute; left: 0; top: 0.65em; width: 5px; height: 5px; border-radius: 50%; background: #ff8a3d; }
`;

const Body = styled(motion.div)`
  display: grid;
  gap: 12px;
  min-width: 0;
  align-content: start;
`;

const PlaceName = styled.h3`
  margin: 0;
  font-size: clamp(21px, 3vw, 28px);
  overflow-wrap: anywhere;
  line-height: 1.25;
  color: #1f1d1a;
  letter-spacing: -0.02em;
  word-break: keep-all;

  a {
    display: inline-flex;
    max-width: 100%;
    align-items: center;
    gap: 6px;
    color: inherit;
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: border-color 160ms ease, color 160ms ease;
  }
  a svg { color: #ff8a3d; flex-shrink: 0; }
  a:hover { color: #bc4000; border-bottom-color: rgba(154, 63, 25, 0.35); }
  a:hover svg { color: #bc4000; }
  a:hover .n { color: #bc4000; }
  a:focus-visible { outline: 2px solid #ff8a3d; outline-offset: 3px; border-radius: 4px; }

  [data-theme="dark"] & {
    color: #f5f1ea;
  }
`;

const Meta = styled.p`
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  color: #55555a;
  word-break: keep-all;
  strong { font-weight: 650; color: #242424; }
  strong + span::before { content: "·"; margin: 0 8px; color: #ff8a3d; }
  [data-theme="dark"] & { color: #ddd; strong { color: #fff; } }
`;

const Address = styled.p`
  margin: 4px 0 0;
  color: #6b6b70;
  font-size: 14px;
  line-height: 1.5;
  word-break: keep-all;
`;

const WhyLabel = styled.p`
  margin: 0;
  color: #55555a;
  font-size: 14px;
  font-weight: 700;

  [data-theme="dark"] & {
    color: #f5f1ea;
  }
`;

const Why = styled.p`
  margin: 0;
  color: #1f1d1a;
  font-size: 17px;
  line-height: 1.8;
  word-break: keep-all;

  [data-theme="dark"] & {
    color: rgba(240, 236, 228, 0.88);
  }
`;

const Description = styled.p`
  margin: 12px 0 0;
  color: #383838;
  font-size: 16px;
  line-height: 1.8;
  word-break: keep-all;
  overflow-wrap: anywhere;
  max-width: 72ch;
  [data-theme="dark"] & { color: #eee; }
`;

const PlaceDetails = styled.details`
  margin-top: 6px;
  summary {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    color: #353535;
    cursor: pointer;
    font-size: 15px;
    font-weight: 600;
    list-style: none;
  }
  summary::-webkit-details-marker { display: none; }
  summary::after {
    content: "";
    width: 7px;
    height: 7px;
    border: solid currentColor;
    border-width: 0 1.5px 1.5px 0;
    transform: translateY(-2px) rotate(45deg);
  }
  &[open] summary::after { transform: translateY(2px) rotate(225deg); }
  p { margin-top: 0; }
  [data-theme="dark"] & summary { color: #eee; }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;

  a,
  button {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 13px;
    border-radius: 999px;
    border: 1px solid rgba(31, 29, 26, 0.14);
    background: transparent;
    color: #2b2925;
    font-size: 14px;
    text-decoration: none;
    cursor: pointer;
    transition:
      background-color 160ms ease,
      border-color 160ms ease;
  }
  a:hover,
  button:hover {
    background: rgba(255, 138, 61, 0.07);
    border-color: rgba(255, 138, 61, 0.35);
  }
  button[aria-pressed="true"] {
    background: rgba(255, 138, 61, 0.12);
    border-color: rgba(255, 138, 61, 0.5);
    color: #bc4000;
  }
  [data-theme="dark"] & {
    a,
    button {
      color: #f5f1ea;
      border-color: rgba(255, 255, 255, 0.18);
    }
  }
`;

const TasteTitle = styled.p`
  margin: 0;
  font-size: 20px;
  line-height: 1.45;
  color: #bc4000;
  font-weight: 700;
  letter-spacing: -0.02em;
  word-break: keep-all;
  [data-theme="dark"] & {
    color: #ffb489;
  }
`;

const VibeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 10px;
  span {
    padding: 4px 11px;
    border-radius: 999px;
    background: #fff2eb;
    color: #a13900;
    font-size: 13px;
  }
  [data-theme="dark"] & span {
    background: rgba(255, 255, 255, 0.07);
    color: rgba(240, 236, 228, 0.85);
  }
`;

const Note = styled.div`
  p[data-highlight] + p { margin-top: 8px; }
  p[data-highlight] { font-weight: 600; line-height: 1.75; }
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
  min-width: 0;
  max-width: 100%;
  padding: 16px 0 0;
  border-top: 1px solid #e9e2da;
  & > div {
    min-width: 0;
  }
  strong {
    display: block;
    margin-bottom: 8px;
    font-size: 14px;
    color: #55555a;
  }
  p {
    margin: 0;
    font-size: 16px;
    line-height: 1.6;
    color: #2b2925;
    word-break: keep-all;
  }
  [data-theme="dark"] & {
    background: rgba(255, 255, 255, 0.05);
    strong,
    p {
      color: rgba(240, 236, 228, 0.9);
    }
  }
`;

const Reviews = styled.div`
  display: grid;
  gap: 8px;
  strong {
    font-size: 14px;
    color: #1f1d1a;
  }
  a {
    display: grid;
    gap: 2px;
    padding: 10px 12px;
    border: 1px solid rgba(31, 29, 26, 0.1);
    border-radius: 12px;
    color: inherit;
    text-decoration: none;
    transition: background-color 160ms ease;
  }
  a:hover {
    background: #faf7f2;
  }
  .t {
    font-size: 14px;
    font-weight: 600;
    color: #1f1d1a;
  }
  .s {
    font-size: 14px;
    color: #55555a;
    line-height: 1.5;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .m {
    font-size: 13px;
    color: #6b6b70;
  }
  [data-theme="dark"] & {
    strong,
    .t {
      color: #f5f1ea;
    }
    a {
      border-color: rgba(255, 255, 255, 0.12);
    }
  }
`;

const PendingRecommendation = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  padding-block: 10px;
  color: #73675e;
  font-size: 14px;
  [data-theme="dark"] & { color: #dbcabc; }
  &::before {
    content: "";
    width: 24px;
    height: 2px;
    background: #ff8a3d;
    transform-origin: left;
  }
  @media (prefers-reduced-motion: no-preference) {
    &::before { animation: journeyWait 1.3s ease-in-out infinite alternate; }
    @keyframes journeyWait { from { transform: scaleX(.35); opacity: .5; } }
  }
`;

const Recommendation = styled.section`
  display: grid;
  gap: 12px;
  min-width: 0;
`;

const Intro = styled(motion.p)`
  margin: 0;
  font-size: 17px;
  line-height: 1.75;
  color: #2b2925;
  word-break: keep-all;
  [data-theme="dark"] & {
    color: rgba(240, 236, 228, 0.88);
  }
`;

const Compare = styled(motion.section)`
  display: grid;
  gap: 4px;
  padding-top: 16px;
  border-top: 2px solid #1f1d1a;
  h3 {
    margin: 0 0 4px;
    font-size: 22px;
    font-weight: 700;
    letter-spacing: -0.02em;
    color: #1f1d1a;
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  li + li { border-top: 1px solid rgba(31, 29, 26, 0.1); }
  a {
    display: grid;
    grid-template-columns: 56px minmax(0, 1fr) auto;
    align-items: center;
    gap: 16px;
    padding: 12px 0;
    color: inherit;
    text-decoration: none;
  }
  a:focus-visible { outline: 2px solid #ff8a3d; outline-offset: 2px; border-radius: 8px; }
  .num {
    color: #1f1d1a;
    font-size: 30px;
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }
  .body { display: grid; gap: 4px; min-width: 0; }
  .n { font-size: 17px; font-weight: 700; color: #1f1d1a; word-break: keep-all; }
  .t { font-size: 15px; color: #55555a; line-height: 1.5; word-break: keep-all; }
  .tags { display: flex; gap: 10px; color: #383532; font-size: 14px; font-weight: 600; white-space: nowrap; }
  .closing {
    margin: 14px 0 0;
    color: #2b2925;
    font-size: 17px;
    line-height: 1.85;
    word-break: keep-all;
  }
  @media (max-width: 640px) {
    a { grid-template-columns: 40px minmax(0, 1fr); gap: 12px; }
    .num { font-size: 24px; }
    .tags { display: none; }
  }
`;

const chapterVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  // 순번만큼 늦추면 스크롤해 내려와도 아래 장소가 한참 비어 보인다. 화면 진입 즉시 짧게 나타난다.
  show: () => ({
    opacity: 1,
    y: 0,
    transition: { duration: Math.min(ENTER_MS, 0.45), ease: EASE_OUT },
  }),
};

const figureVariants: Variants = {
  hidden: { opacity: 0, scale: 1.04 },
  show: { opacity: 1, scale: 1, transition: { duration: 0.8, ease: EASE_OUT } },
};

const bodyVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } },
};

const lineVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: EASE_OUT } },
};

/** 큐레이션 문장이 도착하면 글자가 써지듯 드러난다. 스크린 리더와 모션 감소 사용자는 전체 문장을 바로 받는다. */
/** 본문 속 핵심 구절을 형광 밑줄로 감싼다. 겹치거나 없는 구절은 무시한다. */
function withHighlights(text: string, phrases: string[] | undefined): React.ReactNode {
  if (!phrases?.length || !text) return text;
  const ranges: Array<[number, number]> = [];
  for (const phrase of phrases) {
    if (!phrase?.trim()) continue;
    const at = text.indexOf(phrase.trim());
    if (at < 0) continue;
    const end = at + phrase.trim().length;
    if (ranges.some(([a, b]) => at < b && end > a)) continue;
    ranges.push([at, end]);
  }
  if (!ranges.length) return text;
  ranges.sort((x, y) => x[0] - y[0]);
  const out: React.ReactNode[] = [];
  let cursor = 0;
  ranges.forEach(([a, b], i) => {
    if (a > cursor) out.push(text.slice(cursor, a));
    out.push(<Mark key={i}>{text.slice(a, b)}</Mark>);
    cursor = b;
  });
  if (cursor < text.length) out.push(text.slice(cursor));
  return out;
}

function Mark({ children }: { children: string }) {
  const reduce = useReducedMotion();
  return (
    <Ink initial={reduce ? false : { backgroundSize: "0% 100%" }}
      whileInView={{ backgroundSize: "100% 100%" }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: reduce ? 0 : 0.55, ease: "easeOut" }}>
      {children}
    </Ink>
  );
}

const Ink = styled(motion.mark)`
  padding: 0 2px;
  color: inherit;
  font-weight: 650;
  background: linear-gradient(transparent 68%, rgba(255, 154, 64, 0.24) 68%) no-repeat;
  text-decoration: none;
  box-decoration-break: clone;
  border-radius: 2px;
`;

function PlaceChapter({
  place,
  index,
  total,
  reason,
  onOpen,
  curated,
  reviews,
  stampEligible,
}: {
  place: PlaceResource;
  index: number;
  total: number;
  reason: string | null;
  onOpen?: () => void;
  curated?: CurationPlace;
  reviews?: CurationReview[];
  stampEligible?: boolean;
}) {
  const reduce = useReducedMotion();
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const isBookmarked = useBookmarkStore((s) => s.isBookmarked(place.ref.id));
  const toggleBookmark = useBookmarkStore((s) => s.toggleBookmark);
  const images = place.images?.filter((image) => image.url) ?? [];
  const [failedImages, setFailedImages] = useState<string[]>([]);
  const galleryImages = (images.length ? images : place.image ? [place.image] : [])
    .filter(image => !failedImages.includes(image.url));
  const selectedImage = galleryImages[Math.min(selectedImageIndex, galleryImages.length - 1)];
  const [loadedPhoto, setLoadedPhoto] = useState<string>();
  const hasImage = Boolean(selectedImage?.url);
  const location = shortLocation(place.address);
  const category = categoryLabel(place.category);
  const extra = dedupeSummary(
    curated?.whyForYou || reason,
    place.summary,
  );

  const highlights = [...new Set([curated?.highlight, ...(place.highlights ?? [])]
    .filter((value): value is string => typeof value === "string" && Boolean(value.trim()))
    .map(value => value.trim()))];
  const hasDeepStory = Boolean(curated?.editorialLead || curated?.storyParagraphs?.length || curated?.narrative);
  const showOriginal = !hasDeepStory && !curated?.whyForYou && !reason;
  const phrases = curated?.keyPhrases?.length
    ? curated.keyPhrases
    : [curated?.highlight, ...(place.highlights ?? []), ...(curated?.vibeTags ?? [])]
        .filter((phrase): phrase is string => !!phrase && phrase.length >= 3 && phrase.length <= 40)
        .slice(0, 4);
  const hasGuide = Boolean(curated?.experienceMoments?.length || curated?.practicalTips?.length || curated?.nearbySuggestions?.length);
  const hasDeepAside = Boolean(hasGuide || reviews?.length || curated?.sources?.length);


  return (
    <Chapter
      $flip={index % 2 === 1}
      $hasImage={hasImage}
      custom={index}
      variants={reduce ? undefined : chapterVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      id={`journey-place-${index + 1}`}
      aria-label={`${index + 1}번째 추천 ${place.title}`}
      >
      <div data-chapter-rule>
        <span className="position" role="img" aria-label={`추천 ${index + 1}번째, 전체 ${total}곳`}>
          {String(index + 1).padStart(2, "0")}
          <small>/{String(total).padStart(2, "0")}</small>
        </span>
        <PlaceName>
              <a
                href={`https://search.naver.com/search.naver?query=${encodeURIComponent([location?.split(" · ").join(" "), place.title].filter(Boolean).join(" "))}`}
                target="_blank"
                rel="noopener noreferrer"
                title={`네이버에서 ${place.title} 검색`}
              >
                {place.title}
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} aria-hidden="true" />
              </a>
            </PlaceName>
      </div>
      {hasImage ? (
        <Gallery data-gallery>
          <Figure variants={reduce ? undefined : figureVariants} $fallback={false}>
            <img key={selectedImage.url} src={selectedImage.url} alt={selectedImage.alt || place.title}
              loading={index === 0 ? "eager" : "lazy"} decoding="async" onLoad={() => setLoadedPhoto(selectedImage.url)}
              onError={() => {
                setLoadedPhoto(undefined);
                setFailedImages(previous => [...previous, selectedImage.url]);
                setSelectedImageIndex(0);
              }} />
            {loadedPhoto === selectedImage.url && (selectedImage.sourceName || place.image?.sourceName) && (
              <figcaption>사진: {selectedImage.sourceName || place.image?.sourceName}</figcaption>
            )}
          </Figure>
          {galleryImages.length > 1 && (
            <GalleryThumbnails aria-label={`${place.title} 사진 ${galleryImages.length}장`}>
              {galleryImages.map((image, imageIndex) => (
                <button key={`${image.url}-${imageIndex}`} type="button" aria-label={`${imageIndex + 1}번째 사진 보기`}
                  aria-pressed={imageIndex === selectedImageIndex} onClick={() => setSelectedImageIndex(imageIndex)}>
                  <img src={image.url} alt="" loading="lazy" />
                </button>
              ))}
            </GalleryThumbnails>
          )}
        </Gallery>
      ) : null}
      <Body data-text-only={hasImage ? undefined : true} data-chapter-body variants={reduce ? undefined : bodyVariants}>
        <motion.div variants={reduce ? undefined : lineVariants}>
          {(category || location) && (
            <Meta>
              {category && <strong>{category}</strong>}
              {location && <span>{location.replace(" · ", " ")}</span>}
            </Meta>
          )}
          {place.address && <Address>{place.address}</Address>}
          {extra && (showOriginal || extra.length <= 90 ? (
            <Description>{withHighlights(extra, phrases)}</Description>
          ) : (
            <PlaceDetails>
              <summary>장소 소개</summary>
              <Description>{withHighlights(extra, phrases)}</Description>
            </PlaceDetails>
          ))}
        </motion.div>
        {(curated?.tasteTitle || curated?.whyForYou || reason || highlights.length > 0 || curated?.bestFor) && (
          <Recommendation aria-label="장소 추천 이유" data-arrival={!reduce && Boolean(curated)}>
            {curated?.tasteTitle ? (
              <motion.div data-title>
                <TasteTitle>{withHighlights(curated.tasteTitle, phrases)}</TasteTitle>
                {curated.vibeTags.length > 0 && (
                  <VibeRow>
                    {curated.vibeTags.map((t) => (
                      <span key={t}>{t}</span>
                    ))}
                  </VibeRow>
                )}
              </motion.div>
            ) : null}
            {(curated?.whyForYou || reason) && (
              <WhyBlock data-reason>
                <WhyLabel>이 여정에 어울리는 이유</WhyLabel>
                <Why>{withHighlights(curated?.whyForYou || reason || "", phrases)}</Why>
              </WhyBlock>
            )}
            {(highlights.length > 0 || curated?.bestFor) && (
              <motion.div>
                <Note>
                  {highlights.length > 0 && (
                    <div>
                      <strong>여기만의 포인트</strong>
                      {highlights.map(text => (
                        <p key={text} data-highlight>{withHighlights(text, curated?.keyPhrases)}</p>
                      ))}
                    </div>
                  )}
                  {curated?.bestFor && (
                    <div>
                      <strong>이런 분께 추천해요</strong>
                      <p>{withHighlights(curated.bestFor, phrases)}</p>
                    </div>
                  )}
                </Note>
              </motion.div>
            )}
          </Recommendation>
        )}
        <div>
          <Actions>
            {stampEligible && <EligibleStampCheckInLink placeId={place.ref.id} />}
            <a
              href={mapHref(place)}
              onClick={() => onOpen?.()}
            >
              지도에서 보기{" "}
              <HugeiconsIcon
                icon={ArrowUpRight01Icon}
                size={15}
                aria-hidden="true"
              />
            </a>
            <button
              type="button"
              aria-pressed={isBookmarked}
              onClick={() =>
                toggleBookmark({
                  id: place.ref.id,
                  name: place.title,
                  category: place.category,
                  addr: place.address ?? undefined,
                  image: place.image?.url,
                  lat: place.location?.latitude,
                  lng: place.location?.longitude,
                })
              }
            >
              <HugeiconsIcon
                icon={Bookmark01Icon}
                size={15}
                fill={isBookmarked ? "currentColor" : "none"}
                aria-hidden="true"
              />
              {isBookmarked ? "저장됨" : "저장"}
            </button>
          </Actions>
        </div>
      </Body>
      {(hasDeepStory || hasDeepAside) && (
        <Deep data-arrival={!reduce} $split={hasDeepStory && hasDeepAside}>
          {hasDeepStory && <DeepMain>
            {curated?.editorialLead && (
              <EditorialLead>{withHighlights(curated.editorialLead, phrases)}</EditorialLead>
            )}
            {curated?.storyParagraphs?.map((paragraph, paragraphIndex) => (
              <EditorialText key={`${place.ref.id}-story-${paragraphIndex}`}>{withHighlights(paragraph, phrases)}</EditorialText>
            ))}
            {curated?.narrative && (
              <motion.div>
                <EditorialLabel>이 장소에서 보내는 시간</EditorialLabel>
                <EditorialText>{withHighlights(curated.narrative, phrases)}</EditorialText>
              </motion.div>
            )}
          </DeepMain>}
          {hasDeepAside && <DeepAside>
            {hasGuide && (
              <VisitGuide aria-label="방문 안내">
                {([
                  ["이곳에서 즐길 거리", curated?.experienceMoments],
                  ["방문 전 참고하세요", curated?.practicalTips],
                  ["함께 둘러볼 곳", curated?.nearbySuggestions],
                ] as const).map(([label, items]) => items?.length ? (
                  <div key={label}>
                    <EditorialLabel>{label}</EditorialLabel>
                    <ExperienceList>{items.map((item) => <li key={item}>{withHighlights(item, phrases)}</li>)}</ExperienceList>
                  </div>
                ) : null)}
              </VisitGuide>
            )}
        {reviews && reviews.length > 0 && (
          <Reviews>
            <strong>다녀온 분들의 블로그 후기</strong>
            {reviews.map((r) => (
              <a
                key={r.url}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span className="t">{r.title}</span>
                {r.snippet && <span className="s">{r.snippet}</span>}
                <span className="m">
                  {[
                    r.author,
                    r.date &&
                      `${r.date.slice(0, 4)}.${r.date.slice(4, 6)}.${r.date.slice(6, 8)}`,
                  ]
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  · 네이버 블로그 ↗
                </span>
              </a>
            ))}
          </Reviews>
        )}
        {curated?.sources && curated.sources.length > 0 && (
          <Reviews aria-label="이 설명에 참고한 검색 출처">
            <strong>이 설명에 참고한 출처</strong>
            {curated.sources.map((source) => (
              <a key={source.url} href={source.url} target="_blank" rel="noopener noreferrer">
                <span className="t">{source.title || source.url}</span>
                <span className="m">Google 검색 출처 ↗</span>
              </a>
            ))}
            {curated.searchEntryPoint && (
              <iframe
                title="Google 검색 추천"
                srcDoc={curated.searchEntryPoint}
                sandbox="allow-popups allow-popups-to-escape-sandbox"
                style={{ width: "100%", height: 72, border: 0, marginTop: 8 }}
              />
            )}
          </Reviews>
        )}
          </DeepAside>}
        </Deep>
      )}

    </Chapter>
  );
}

export default function JourneyStoryResult(props: Parameters<typeof JourneyResultRun>[0]) {
  return <JourneyResultRun key={JSON.stringify([props.explorationId, props.runId, props.query])} {...props} />;
}

function JourneyResultRun({
  footer,
  lead,
  places,
  reasonByPlace,
  onOpenPlace,
  animate = true,
  explorationId,
  runId,
  query,
}: {
  footer?: React.ReactNode;
  lead: string | null;
  places: PlaceResource[];
  reasonByPlace: ReadonlyMap<string, string>;
  onOpenPlace?: () => void;
  /** 방금 도착한 답만 흘려 보낸다. 지난 대화는 바로 보여 준다. */
  animate?: boolean;
  explorationId?: string | null;
  runId?: string | null;
  query?: string | null;
}) {
  const reduce = useReducedMotion() || !animate;
  const [leadDone, setLeadDone] = useState(!lead || Boolean(reduce));
  const [curation, setCuration] = useState<JourneyCuration | null>(null);
  const [curating, setCurating] = useState(Boolean(explorationId && runId));
  const [revealed, setRevealed] = useState(0);
  const { items: eligibility } = useStampEligibilityBatch(places.map(({ ref }) => ref.id));
  const eligiblePlaceIds = new Set(eligibility.filter((item) => item.eligible).map((item) => item.placeId));

  useEffect(() => {
    if (!explorationId || !runId) {
      setCurating(false);
      return;
    }
    setCurating(true);
    const release = markCurationBusy();
    const stop = streamJourneyCuration(explorationId, runId, query ?? null, ({ curation: next, done }) => {
      setCuration(next);
      if (done) {
        setCurating(false);
        release();
      }
    });
    return () => {
      stop();
      release();
    };
  }, [explorationId, runId, query]);

  const byPlace = useMemo(
    () => new Map((curation?.places ?? []).map((p) => [p.placeId, p])),
    [curation],
  );
  const rows = places.map((place, index) => ({
    place,
    index,
    curated: byPlace.get(place.ref.id),
  }));
  // 원본 추천 순서를 유지한다. 종료 시 누락된 설명은 기본 장소 정보로 대체한다.
  const missing = rows.findIndex(row => !row.curated);
  const ready = curating && missing >= 0 ? missing : rows.length;
  const visibleCount = reduce ? ready : Math.min(ready, revealed);
  useEffect(() => {
    if (!leadDone || reduce || revealed >= ready) return;
    const timer = window.setTimeout(() => setRevealed(n => n + 1), revealed ? 420 : 0);
    return () => window.clearTimeout(timer);
  }, [leadDone, reduce, ready, revealed]);

  const countMatches = [...(query ?? "").matchAll(/(?:^|[^0-9])([1-9]\d?)\s*곳(?=만|을|이|으로|\s|[.?!,]|$)/g)];
  const requested = countMatches.length === 1 ? Number(countMatches[0][1]) : 0;
  const showCompare = Boolean(
    curation?.generated && rows.some((r) => r.curated?.tasteTitle),
  );

  return (
    <>
    <Story aria-label="추천 장소">
      {lead && (
        <StreamingLead
          text={lead}
          animate={!reduce}
          onDone={() => setLeadDone(true)}
        />
      )}
      {leadDone && requested > rows.length && rows.length > 0 && (
        <Description role="status">
          요청하신 {requested}곳 중 {rows.length}곳을 찾았어요. 더 필요하면 근처 지역까지 넓혀서 물어보세요.
        </Description>
      )}
      {leadDone && curation?.intro && (
        <Intro
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: ENTER_MS, ease: EASE_OUT }}
        >
          {curation.intro}
        </Intro>
      )}
      {leadDone && visibleCount > 0 && (
        <PlaceSteps aria-label="추천 장소 순서">
          {rows.slice(0, visibleCount).map(({ place, index, curated }) => (
            <PlaceChapter
              key={place.ref.id || index}
              place={place}
              index={index}
              total={rows.length}
              reason={reasonByPlace.get(place.ref.id) ?? null}
              onOpen={onOpenPlace}
              curated={curated}
              reviews={curation?.reviews?.[place.ref.id]}
              stampEligible={eligiblePlaceIds.has(place.ref.id)}
            />
          ))}
        </PlaceSteps>
      )}
      {leadDone && visibleCount < rows.length && (
        <PendingRecommendation role="status">
          {visibleCount === 0
            ? "첫 번째 장소를 소개할게요"
            : `다음 장소를 불러오고 있어요 · ${visibleCount + 1}/${rows.length}`}
        </PendingRecommendation>
      )}
      {leadDone && !curating && visibleCount >= rows.length && showCompare && (
        <Compare
          aria-label="추천 장소 한눈에 비교"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: ENTER_MS, ease: EASE_OUT }}
        >
          <h3>한눈에 비교</h3>
          <ol>
            {rows.map(({ place, index, curated }) => (
              <li key={place.ref.id || index}>
                <a
                  href={`#journey-place-${index + 1}`}
                  onClick={(event) => {
                    const target = document.getElementById(`journey-place-${index + 1}`);
                    if (!target) return;
                    event.preventDefault();
                    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
                  }}
                >
                  <span className="num">{String(index + 1).padStart(2, "0")}</span>
                  <span className="body">
                    <span className="n">{place.title}</span>
                    <span className="t">{curated?.tasteTitle || categoryLabel(place.category) || ""}</span>
                  </span>
                  <span className="tags">
                    {(curated?.vibeTags ?? []).slice(0, 2).map((tag) => <span key={tag}>#{tag}</span>)}
                  </span>
                </a>
              </li>
            ))}
          </ol>
          {curation?.closing && <p className="closing">{curation.closing}</p>}
        </Compare>
      )}
    </Story>
    {leadDone && !curating && visibleCount >= rows.length && footer}
    </>
  );
}
