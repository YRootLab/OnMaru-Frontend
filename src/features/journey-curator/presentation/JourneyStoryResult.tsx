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
  background: #c4572a;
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
`;

const PlaceSteps = styled.div`
  display: grid;
  gap: 0;
`;

const PlaceStep = styled.div`
  position: relative;
  min-width: 0;
  padding-left: 54px;

  &::before {
    content: "";
    position: absolute;
    top: 17px;
    bottom: -17px;
    left: 17px;
    width: 1px;
    background: #d9d3cc;
  }

  &:last-child::before { bottom: 0; }

  @media (max-width: 640px) { padding-left: 44px; }
`;

const StepNumber = styled(motion.span)`
  position: absolute;
  top: 28px;
  left: 0;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 35px;
  height: 35px;
  border: 1px solid #c4572a;
  border-radius: 50%;
  background: #fff;
  color: #8d3d1d;
  font-size: 13px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;

  [data-theme='dark'] & { background: #262321; color: #ffb489; }
`;

const Chapter = styled(motion.article, {
  shouldForwardProp: (prop) => prop !== "$flip" && prop !== "$hasImage",
})<{ $flip: boolean; $hasImage: boolean }>`
  display: grid;
  grid-template-columns: ${({ $hasImage }) => ($hasImage ? "minmax(0, 1.05fr) minmax(0, 1fr)" : "1fr")};
  column-gap: 40px;
  row-gap: 28px;
  align-items: start;
  margin: 0;
  padding: 0 0 36px;
  scroll-margin-top: 96px;

  /* 장소 경계: 상자 대신 굵은 상단 선과 순번 표식으로 구분해 좌우 여백을 늘리지 않는다. */
  & > [data-chapter-rule] {
    grid-column: 1 / -1;
    display: flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 4px;
    padding-top: 16px;
    border-top: 2px solid #1f1d1a;
    font-variant-numeric: tabular-nums;
  }
  & > [data-chapter-rule] .num {
    color: #1f1d1a;
    font-size: 44px;
    font-weight: 300;
    line-height: 1;
    letter-spacing: -0.04em;
  }
  & > [data-chapter-rule] .of {
    margin-right: 14px;
    color: #8a8a8f;
    font-size: 15px;
    font-weight: 700;
  }
  & > [data-chapter-rule] h3 { align-self: baseline; }
  @media (max-width: 760px) {
    & > [data-chapter-rule] .num { font-size: 34px; }
  }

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
    border-color: rgba(255, 255, 255, 0.7);
    color: rgba(240, 236, 228, 0.7);
  }

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    row-gap: 18px;
    padding-bottom: 48px;
    & > [data-gallery],
    & > [data-chapter-body] {
      grid-row: auto;
      grid-column: 1;
    }
  }
`;

const Figure = styled(motion.figure)<{ $fallback: boolean }>`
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
`;

const GalleryThumbnails = styled.div`
  display: flex;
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
  button[aria-pressed='true'] { border-color: #fb5d1f; }
  img { width: 100%; height: 100%; object-fit: cover; }
`;

const MissingPhoto = styled.div`
  width: 100%;
  height: 100%;
  display: grid;
  place-items: center;
  padding: 24px;
  box-sizing: border-box;
  color: #55555a;
  text-align: center;
  font-size: 14px;
  line-height: 1.65;
  font-weight: 600;
`;

const EditorialLabel = styled.strong`
  display: block;
  margin-bottom: 10px;
  color: #8a5b3d;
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
  gap: 40px;
  align-items: start;
  padding-top: 24px;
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

const AsideCard = styled.div`
  padding: 18px 20px;
  border: 1px solid rgba(31, 29, 26, 0.1);
  border-radius: 16px;
  background: #fcfaf7;
  [data-theme="dark"] & {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.1);
  }
`;

const NearbyRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  span {
    padding: 6px 12px;
    border-radius: 999px;
    border: 1px solid rgba(31, 29, 26, 0.12);
    background: #fff;
    color: #2b2925;
    font-size: 14px;
  }
`;

const SourceDisclosure = styled.div`
  border-top: 1px solid rgba(31, 29, 26, 0.08);
  padding-top: 14px;
  button {
    display: flex;
    width: 100%;
    align-items: center;
    justify-content: space-between;
    padding: 0;
    border: 0;
    background: none;
    color: #55555a;
    font: inherit;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
  }
  .chev {
    color: #8a5b3d;
    font-size: 13px;
    font-weight: 600;
  }
  p {
    margin: 10px 0 0;
    color: #55555a;
    font-size: 15px;
    line-height: 1.75;
    word-break: keep-all;
  }
`;



const WhyBlock = styled.div`
  display: grid;
  gap: 6px;
  margin-top: 6px;
  max-width: 72ch;
`;

const NameRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 12px;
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
  li::before { content: ""; position: absolute; left: 0; top: 0.65em; width: 5px; height: 5px; border-radius: 50%; background: #c4572a; }
`;

const Body = styled(motion.div)`
  display: grid;
  gap: 12px;
  min-width: 0;
  align-content: start;
`;

const PlaceName = styled.h3`
  margin: 0;
  font-size: 28px;
  line-height: 1.25;
  color: #1f1d1a;
  letter-spacing: -0.02em;
  word-break: keep-all;

  a {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    color: inherit;
    text-decoration: none;
    border-bottom: 1px solid transparent;
    transition: border-color 160ms ease, color 160ms ease;
  }
  a svg { color: #b8a99a; flex-shrink: 0; }
  a:hover { color: #9a3f19; border-bottom-color: rgba(154, 63, 25, 0.35); }
  a:hover svg { color: #9a3f19; }
  a:hover .n { color: #9a3f19; }
  a:focus-visible { outline: 2px solid #c4572a; outline-offset: 3px; border-radius: 4px; }

  [data-theme="dark"] & {
    color: #f5f1ea;
  }
`;

const Meta = styled.p`
  display: flex;
  flex-wrap: wrap;
  gap: 2px 10px;
  align-items: center;
  margin: 6px 0 0;
  color: #8a5b3d;
  font-size: 15px;
  font-weight: 600;

  .chip {
    padding: 2px 9px;
    border-radius: 999px;
    border: 1px solid rgba(31, 29, 26, 0.14);
    color: #3a3833;
  }

  [data-theme="dark"] & {
    color: rgba(240, 236, 228, 0.7);
    .chip {
      color: inherit;
      border-color: rgba(255, 255, 255, 0.18);
    }
  }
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

const More = styled.p<{ $open: boolean }>`
  margin: 0;
  color: #55555a;
  font-size: 15px;
  line-height: 1.7;
  word-break: keep-all;
  ${({ $open }) => ($open ? "" : "display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;")}

  [data-theme='dark'] & {
    color: rgba(240, 236, 228, 0.66);
  }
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
    background: rgba(196, 87, 42, 0.07);
    border-color: rgba(196, 87, 42, 0.35);
  }
  button[aria-pressed="true"] {
    background: rgba(196, 87, 42, 0.12);
    border-color: rgba(196, 87, 42, 0.5);
    color: #9a3f19;
  }
  .linklike {
    padding: 0;
    border: 0;
    color: #55555a;
    font-size: 14px;
    text-decoration: underline;
  }
  .linklike:hover {
    background: none;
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
  color: #9a3f19;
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
    background: #fbf3ea;
    color: #6b4a2b;
    font-size: 13px;
  }
  [data-theme="dark"] & span {
    background: rgba(255, 255, 255, 0.07);
    color: rgba(240, 236, 228, 0.85);
  }
`;

const Note = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  max-width: 88ch;
  padding: 16px 0 0;
  border-top: 1px solid #e9e2da;
  strong {
    display: block;
    margin-bottom: 4px;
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

const Shimmer = styled.span`
  display: block;
  height: 14px;
  border-radius: 7px;
  background: linear-gradient(90deg, #f1ebe2 0%, #f8f4ee 50%, #f1ebe2 100%);
  background-size: 200% 100%;
  animation: curShimmer 1.4s ease-in-out infinite;
  @keyframes curShimmer {
    0% {
      background-position: 100% 0;
    }
    100% {
      background-position: -100% 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`;

const CuratingLine = styled.p`
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  color: #55555a;
  font-size: 15px;
  img {
    width: 28px;
    height: 28px;
    object-fit: contain;
  }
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
  a:focus-visible { outline: 2px solid #c4572a; outline-offset: 2px; border-radius: 8px; }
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
  .tags { display: flex; gap: 10px; color: #8a5b3d; font-size: 14px; font-weight: 600; white-space: nowrap; }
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
    const at = text.indexOf(phrase);
    if (at < 0) continue;
    const end = at + phrase.length;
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

const Mark = styled.mark`
  padding: 0 2px;
  color: inherit;
  font-weight: 650;
  background: linear-gradient(transparent 58%, rgba(244, 143, 177, 0.42) 58%);
  border-radius: 2px;
`;

function TypeText({ text, play }: { text: string; play: boolean }) {
  const [count, setCount] = useState(play ? 0 : text.length);
  useEffect(() => {
    if (!play) { setCount(text.length); return; }
    setCount(0);
    let frame = 0;
    let last = 0;
    const step = (time: number) => {
      if (time - last > 16) {
        last = time;
        setCount((value) => Math.min(text.length, value + 2));
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [text, play]);
  const done = count >= text.length;
  return (
    <span aria-label={text}>
      <span aria-hidden="true">{text.slice(0, count)}</span>
      {!done && <Caret aria-hidden="true" />}
    </span>
  );
}


function PlaceChapter({
  place,
  index,
  total,
  reason,
  onOpen,
  curated,
  reviews,
  curating,
  stampEligible,
}: {
  place: PlaceResource;
  index: number;
  total: number;
  reason: string | null;
  onOpen?: () => void;
  curated?: CurationPlace;
  reviews?: CurationReview[];
  curating?: boolean;
  stampEligible?: boolean;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const isBookmarked = useBookmarkStore((s) => s.isBookmarked(place.ref.id));
  const toggleBookmark = useBookmarkStore((s) => s.toggleBookmark);
  const hasImage = Boolean(place.image?.url);
  const images = place.images?.filter((image) => image.url) ?? [];
  const galleryImages = images.length ? images : place.image ? [place.image] : [];
  const selectedImage = galleryImages[Math.min(selectedImageIndex, galleryImages.length - 1)];
  const location = shortLocation(place.address);
  const category = categoryLabel(place.category);
  const extra = dedupeSummary(
    curated?.whyForYou || reason,
    place.summary,
  );

  const hasEditorialStory = Boolean(curated?.editorialLead || curated?.storyParagraphs?.length);

  const hasDeepStory = Boolean(curated?.editorialLead || curated?.storyParagraphs?.length || curated?.narrative);
  const hasDeepAside = Boolean(curated?.experienceMoments?.length || curated?.practicalTips?.length || curated?.nearbySuggestions?.length);


  return (
    <Chapter
      $flip={index % 2 === 1}
      $hasImage={hasImage}
      custom={index}
      variants={reduce ? undefined : chapterVariants}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0, margin: "0px 0px 240px 0px" }}
      id={`journey-place-${index + 1}`}
      aria-label={`${index + 1}번째 추천 ${place.title}`}
      >
      <div data-chapter-rule>
        <span className="num" aria-label={`추천 ${index + 1}번째, 전체 ${total}곳`}>{String(index + 1).padStart(2, "0")}</span>
        <span className="of" aria-hidden="true">/{String(total).padStart(2, "0")}</span>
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
            <img src={selectedImage?.url || place.image!.url} alt={selectedImage?.alt || place.title} loading="lazy" />
            <figcaption>사진: {selectedImage?.sourceName || "한국관광공사 TourAPI"}</figcaption>
          </Figure>
          {galleryImages.length > 1 && (
            <GalleryThumbnails aria-label={`${place.title} 사진 ${galleryImages.length}장`}>
              {galleryImages.slice(0, 5).map((image, imageIndex) => (
                <button key={`${image.url}-${imageIndex}`} type="button" aria-label={`${imageIndex + 1}번째 사진 보기`}
                  aria-pressed={imageIndex === selectedImageIndex} onClick={() => setSelectedImageIndex(imageIndex)}>
                  <img src={image.url} alt="" loading="lazy" />
                </button>
              ))}
            </GalleryThumbnails>
          )}
        </Gallery>
      ) : null}
      <Body data-chapter-body variants={reduce ? undefined : bodyVariants}>
        <motion.div variants={reduce ? undefined : lineVariants}>
          <Meta>

            {category && <span className="chip">{category}</span>}
            {location && <span>{location}</span>}

            {[category, ...(location ? location.split(" · ") : [])]
              .filter((tag): tag is string => Boolean(tag))
              .map((tag) => (
                <span key={tag}>#{tag.replace(/\s+/g, "")}</span>
              ))}

          </Meta>
          {place.address && <Address>{place.address}</Address>}
        </motion.div>
        {curated?.tasteTitle ? (
          <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE_OUT }}>
            <TasteTitle>{curated.tasteTitle}</TasteTitle>
            {curated.vibeTags.length > 0 && (
              <VibeRow>
                {curated.vibeTags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </VibeRow>
            )}
          </motion.div>
        ) : curating ? (
          <div style={{ display: "grid", gap: 8 }} aria-hidden="true">
            <Shimmer style={{ width: "62%" }} />
            <Shimmer style={{ width: "40%" }} />
          </div>
        ) : null}
        {(curated?.whyForYou || reason) && (
          <WhyBlock>
            <WhyLabel>이 여정에 어울리는 이유</WhyLabel>
            <Why>{curated?.whyForYou ? <TypeText text={curated.whyForYou} play={!reduce} /> : reason}</Why>
          </WhyBlock>
        )}
        {(curated?.highlight || curated?.bestFor) && (
          <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.4 }}>
            <Note>
              {curated?.highlight && (
                <div>
                  <strong>여기만의 포인트</strong>
                  <p>{curated.highlight}</p>
                </div>
              )}
              {curated?.bestFor && (
                <div>
                  <strong>이런 분께 추천해요</strong>
                  <p>{curated.bestFor}</p>
                </div>
              )}
            </Note>
          </motion.div>
        )}
        {(curated?.narrative || curated?.experienceMoments?.length || curated?.practicalTips?.length || curated?.nearbySuggestions?.length) && (
          <motion.div variants={reduce ? undefined : lineVariants}>
            {curated.narrative && <><EditorialLabel>이 장소에서 경험하는 것</EditorialLabel><EditorialText>{curated.narrative}</EditorialText></>}
            {curated.experienceMoments?.length ? <><EditorialLabel>걸으며 발견할 장면</EditorialLabel><ExperienceList>{curated.experienceMoments.map((item) => <li key={item}>{item}</li>)}</ExperienceList></> : null}
            {curated.practicalTips?.length ? <><EditorialLabel>방문 전에 알아둘 점</EditorialLabel><ExperienceList>{curated.practicalTips.map((item) => <li key={item}>{item}</li>)}</ExperienceList></> : null}
            {curated.nearbySuggestions?.length ? <><EditorialLabel>함께 살펴보면 좋은 곳</EditorialLabel><EditorialText>{curated.nearbySuggestions.join(' · ')}</EditorialText></> : null}
          </motion.div>
        )}
        {extra && (!hasEditorialStory || open) && (
          <motion.div variants={reduce ? undefined : lineVariants}>
            <More $open={open}>{extra}</More>
          </motion.div>
        )}
        {reviews && reviews.length > 0 && (
          <Reviews>
            <strong>다녀온 분들의 블로그 후기</strong>
            {reviews.slice(0, 2).map((r) => (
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
        <motion.div variants={reduce ? undefined : lineVariants}>
          <Actions>
            {stampEligible && <EligibleStampCheckInLink placeId={place.ref.id} />}
            <a
              href={mapHref(place)}
              target="_blank"
              rel="noopener noreferrer"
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
            {extra && (hasEditorialStory || extra.length > 90) && (
              <button
                type="button"
                className="linklike"
                aria-expanded={open}
                onClick={() => setOpen((v) => !v)}
              >
                {open
                  ? "접기"
                  : hasEditorialStory
                    ? "원문 소개 보기"
                    : "더 읽기"}
              </button>
            )}
          </Actions>
        </motion.div>
      </Body>
      {curating && !curated && (
        <Deep $split aria-hidden="true" data-skeleton>
          <DeepMain>
            <Shimmer style={{ width: "88%", height: 20 }} />
            <Shimmer style={{ width: "64%", height: 20 }} />
            <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
              {["100%", "96%", "92%", "98%", "60%"].map((w, i) => <Shimmer key={i} style={{ width: w }} />)}
            </div>
            <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
              {["97%", "94%", "72%"].map((w, i) => <Shimmer key={i} style={{ width: w }} />)}
            </div>
          </DeepMain>
          <DeepAside>
            {[3, 2].map((rows, i) => (
              <AsideCard key={i}>
                <Shimmer style={{ width: "46%", marginBottom: 14 }} />
                <div style={{ display: "grid", gap: 10 }}>
                  {Array.from({ length: rows }, (_, r) => <Shimmer key={r} style={{ width: r % 2 ? "78%" : "92%" }} />)}
                </div>
              </AsideCard>
            ))}
          </DeepAside>
        </Deep>
      )}
      {!(curating && !curated) && (hasDeepStory || hasDeepAside || reviews?.length || extra) && (
        <Deep $split={hasDeepAside || Boolean(reviews?.length) || Boolean(curated?.sources?.length)}>
          <DeepMain>
            {curated?.editorialLead && (
              <EditorialLead initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.6 }}>{withHighlights(curated.editorialLead, curated.keyPhrases)}</EditorialLead>
            )}
            {curated?.storyParagraphs?.map((paragraph, paragraphIndex) => (
              <EditorialText key={`${place.ref.id}-story-${paragraphIndex}`} initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.8 + paragraphIndex * 0.35 }}>{withHighlights(paragraph, curated.keyPhrases)}</EditorialText>
            ))}
            {curated?.narrative && (
              <motion.div initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.8 + (curated.storyParagraphs?.length ?? 0) * 0.35 }}>
                <EditorialLabel>이 장소에서 보내는 시간</EditorialLabel>
                <EditorialText>{withHighlights(curated.narrative, curated.keyPhrases)}</EditorialText>
              </motion.div>
            )}
            {extra && curated?.whyForYou && (
              <SourceDisclosure>
                <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
                  <span>한국관광공사 원문 소개</span>
                  <span className="chev" aria-hidden="true">{open ? "접기" : "펼치기"}</span>
                </button>
                {open && <p>{extra}</p>}
              </SourceDisclosure>
            )}
            {extra && !curated?.whyForYou && (
              <More $open={open}>{extra}</More>
            )}
          </DeepMain>
          <DeepAside initial={reduce ? false : { opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EASE_OUT, delay: 0.7 }}>
            {curated?.experienceMoments?.length ? (
              <AsideCard><EditorialLabel>이곳에서 즐겨볼 만한 경험</EditorialLabel><ExperienceList>{curated.experienceMoments.map((item) => <li key={item}>{item}</li>)}</ExperienceList></AsideCard>
            ) : null}
            {curated?.practicalTips?.length ? (
              <AsideCard><EditorialLabel>방문 전에 알아둘 점</EditorialLabel><ExperienceList>{curated.practicalTips.map((item) => <li key={item}>{item}</li>)}</ExperienceList></AsideCard>
            ) : null}
            {curated?.nearbySuggestions?.length ? (
              <AsideCard><EditorialLabel>함께 살펴보면 좋은 곳</EditorialLabel><NearbyRow>{curated.nearbySuggestions.map((item) => <span key={item}>{item}</span>)}</NearbyRow></AsideCard>
            ) : null}
        {reviews && reviews.length > 0 && (
          <Reviews>
            <strong>다녀온 분들의 블로그 후기</strong>
            {reviews.slice(0, 2).map((r) => (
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
            {curated.sources.slice(0, 6).map((source) => (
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
          </DeepAside>
        </Deep>
      )}

    </Chapter>
  );
}

export default function JourneyStoryResult({
  lead,
  places,
  reasonByPlace,
  onOpenPlace,
  animate = true,
  explorationId,
  runId,
  query,
}: {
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
  const [visibleCount, setVisibleCount] = useState(reduce ? places.length : 0);
  const { items: eligibility } = useStampEligibilityBatch(places.map(({ ref }) => ref.id));
  const eligiblePlaceIds = new Set(eligibility.filter((item) => item.eligible).map((item) => item.placeId));

  useEffect(() => {
    if (reduce || !leadDone) {
      setVisibleCount(reduce ? places.length : 0);
      return;
    }
    setVisibleCount(1);
    const timer = window.setInterval(() => {
      setVisibleCount((count) => {
        if (count >= places.length) {
          window.clearInterval(timer);
          return count;
        }
        return count + 1;
      });
    }, 520);
    return () => window.clearInterval(timer);
  }, [reduce, leadDone, places.length, explorationId, runId]);

  useEffect(() => {
    if (!explorationId || !runId) {
      setCurating(false);
      return;
    }
    setCurating(true);
    const release = markCurationBusy();
    const stop = streamJourneyCuration(explorationId, runId, query ?? null, ({ curation: next, done }) => {
      setCuration(next.places.length || next.intro ? next : done ? null : next);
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
  const showCompare = Boolean(
    curation?.generated && rows.some((r) => r.curated?.tasteTitle),
  );

  return (
    <Story aria-label="추천 장소">
      {lead && (
        <StreamingLead
          text={lead}
          animate={!reduce}
          onDone={() => setLeadDone(true)}
        />
      )}
      {leadDone && curating && (
        <CuratingLine role="status">
          <img
            src="/images/character/Oni_search.png"
            alt=""
            aria-hidden="true"
          />
          온이가 장소마다 어울리는 취향과 분위기를 정리하고 있어요
        </CuratingLine>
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
      {leadDone && (
        <PlaceSteps aria-label="추천 장소 순서">
          {rows.slice(0, visibleCount).map(({ place, index, curated }) => (
            <PlaceStep key={place.ref.id || index}>
              <StepNumber
                aria-hidden="true"
                initial={reduce ? false : { opacity: 0, scale: 0.75 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, ease: EASE_OUT }}
              >{String(index + 1).padStart(2, "0")}</StepNumber>
              <PlaceChapter
                place={place}
                index={index}
                total={rows.length}
                reason={reasonByPlace.get(place.ref.id) ?? null}
                onOpen={onOpenPlace}
                curated={curated}
                reviews={curation?.reviews?.[place.ref.id]}
                curating={curating}
                stampEligible={eligiblePlaceIds.has(place.ref.id)}
              />
            </PlaceStep>
          ))}
        </PlaceSteps>
      )}
      {leadDone && visibleCount >= rows.length && showCompare && (
        <Compare
          aria-label="추천 장소 한눈에 비교"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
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
  );
}
