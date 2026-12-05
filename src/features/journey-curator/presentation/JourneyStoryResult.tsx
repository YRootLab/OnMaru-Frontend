"use client";

import { useEffect, useMemo, useState } from "react";
import styled from "@emotion/styled";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, Bookmark01Icon } from "@hugeicons/core-free-icons";
import { useBookmarkStore } from "@/features/map/hooks/useBookmarkStore";
import type { PlaceResource } from "../types/exploration.types";
import {
  fetchJourneyCuration,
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
const STAGGER_S = 0.14;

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
  gap: 26px;
  align-items: start;
  padding: 28px 0 34px;
  background: #fff;
  border-top: 1px solid rgba(31, 29, 26, 0.12);

  ${({ $flip, $hasImage }) => ($flip && $hasImage ? "& > [data-gallery] { order: 2; }" : "")}

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.1);
  }

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 22px 0 28px;
    & > [data-gallery] {
      order: 0;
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

const EditorialBlock = styled(motion.div)`
  display: grid;
  gap: 8px;
  padding-top: 4px;
`;

const EditorialLabel = styled.strong`
  color: #8a5b3d;
  font-size: 13px;
  letter-spacing: -0.01em;
`;

const EditorialText = styled.p<{ $lead?: boolean }>`
  margin: 0;
  color: ${({ $lead }) => ($lead ? '#262321' : '#4a4642')};
  font-size: ${({ $lead }) => ($lead ? '16px' : '15px')};
  font-weight: ${({ $lead }) => ($lead ? 600 : 400)};
  line-height: 1.75;
  word-break: keep-all;
`;

const ExperienceList = styled.ul`
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
  li {
    position: relative;
    padding-left: 16px;
    color: #55555a;
    font-size: 14px;
    line-height: 1.6;
  }
  li::before { content: ""; position: absolute; left: 0; top: 0.65em; width: 5px; height: 5px; border-radius: 50%; background: #c4572a; }
`;

const Body = styled(motion.div)`
  display: grid;
  gap: 10px;
  min-width: 0;
`;

const PlaceName = styled.h3`
  margin: 0;
  font-size: 24px;
  line-height: 1.3;
  color: #1f1d1a;
  letter-spacing: -0.02em;
  word-break: keep-all;

  [data-theme="dark"] & {
    color: #f5f1ea;
  }
`;

const Meta = styled.p`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  margin: 0;
  color: #55555a;
  font-size: 14px;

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
  margin: -2px 0 0;
  color: #666;
  font-size: 14px;
  line-height: 1.5;
  word-break: keep-all;
`;

const WhyLabel = styled.p`
  margin: 4px 0 0;
  color: #1f1d1a;
  font-size: 14px;
  font-weight: 700;

  [data-theme="dark"] & {
    color: #f5f1ea;
  }
`;

const Why = styled.p`
  margin: 0;
  color: #2b2925;
  font-size: 16px;
  line-height: 1.7;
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
  font-size: 17px;
  line-height: 1.5;
  color: #9a3f19;
  font-weight: 600;
  word-break: keep-all;
  [data-theme="dark"] & {
    color: #ffb489;
  }
`;

const VibeRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  span {
    padding: 3px 10px;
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
  gap: 4px;
  padding: 14px 0 4px;
  border-top: 1px solid #e9e2da;
  strong {
    font-size: 14px;
    color: #1f1d1a;
  }
  p {
    margin: 0;
    font-size: 15px;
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
  gap: 14px;
  padding: 22px;
  border: 1px solid rgba(31, 29, 26, 0.09);
  border-radius: 22px;
  background: #fff;
  h3 {
    margin: 0;
    font-size: 20px;
    color: #1f1d1a;
  }
  > p {
    margin: 0;
    font-size: 15px;
    line-height: 1.7;
    color: #55555a;
    word-break: keep-all;
  }
  ol {
    margin: 0;
    padding: 0;
    list-style: none;
    display: grid;
    gap: 8px;
  }
  li {
    display: grid;
    grid-template-columns: 48px minmax(0, 1fr) minmax(0, 1.4fr);
    gap: 12px;
    align-items: center;
    padding: 10px 12px;
    border-radius: 12px;
    background: #faf7f2;
  }
  li b {
    font-size: 14px;
    color: #c4572a;
    font-variant-numeric: tabular-nums;
  }
  li .n {
    font-size: 15px;
    font-weight: 700;
    color: #1f1d1a;
  }
  li .t {
    font-size: 15px;
    color: #3a3833;
    word-break: keep-all;
  }
  .closing {
    color: #2b2925;
    font-size: 16px;
  }
  @media (max-width: 640px) {
    li {
      grid-template-columns: 40px 1fr;
    }
    li .t {
      grid-column: 2;
    }
  }
  [data-theme="dark"] & {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.1);
    h3,
    li .n {
      color: #f5f1ea;
    }
    li {
      background: rgba(255, 255, 255, 0.05);
    }
    li .t,
    .closing {
      color: rgba(240, 236, 228, 0.85);
    }
  }
`;

const chapterVariants: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: ENTER_MS, ease: EASE_OUT, delay: i * STAGGER_S },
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

function PlaceChapter({
  place,
  index,
  reason,
  onOpen,
  curated,
  reviews,
  curating,
}: {
  place: PlaceResource;
  index: number;
  reason: string | null;
  onOpen?: () => void;
  curated?: CurationPlace;
  reviews?: CurationReview[];
  curating?: boolean;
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

  return (
    <Chapter
      $flip={index % 2 === 1}
      $hasImage={hasImage}
      custom={index}
      variants={reduce ? undefined : chapterVariants}
      initial={reduce ? false : "hidden"}
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      aria-label={`${index + 1}번째 추천 ${place.title}`}
      >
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
      <Body variants={reduce ? undefined : bodyVariants}>
        <motion.div variants={reduce ? undefined : lineVariants}>
          <PlaceName>{place.title}</PlaceName>
        </motion.div>
        <motion.div variants={reduce ? undefined : lineVariants}>
          <Meta>
            {category && <span className="chip">{category}</span>}
            {location && <span>{location}</span>}
          </Meta>
          {place.address && <Address>{place.address}</Address>}
        </motion.div>
        {curated?.tasteTitle ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT }}
          >
            <TasteTitle>{curated.tasteTitle}</TasteTitle>
            {curated.vibeTags.length > 0 && (
              <VibeRow style={{ marginTop: 8 }}>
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
          <motion.div variants={reduce ? undefined : lineVariants}>
            <WhyLabel>이 여정에 어울리는 이유</WhyLabel>
            <Why>{curated?.whyForYou || reason}</Why>
          </motion.div>
        )}
        {(curated?.editorialLead || curated?.storyParagraphs?.length) && (
          <EditorialBlock variants={reduce ? undefined : lineVariants}>
            {curated.editorialLead && <EditorialText $lead>{curated.editorialLead}</EditorialText>}
            {curated.storyParagraphs?.map((paragraph, paragraphIndex) => (
              <EditorialText key={`${place.ref.id}-story-${paragraphIndex}`}>{paragraph}</EditorialText>
            ))}
          </EditorialBlock>
        )}
        {(curated?.highlight || curated?.bestFor) && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE_OUT, delay: 0.08 }}
          >
            <Note>
              {curated?.highlight && (
                <>
                  <strong>여기만의 포인트</strong>
                  <p>{curated.highlight}</p>
                </>
              )}
              {curated?.bestFor && (
                <>
                  <strong style={{ marginTop: curated?.highlight ? 6 : 0 }}>
                    이런 분께 추천해요
                  </strong>
                  <p>{curated.bestFor}</p>
                </>
              )}
            </Note>
          </motion.div>
        )}
        {(curated?.narrative || curated?.experienceMoments?.length || curated?.practicalTips?.length || curated?.nearbySuggestions?.length) && (
          <EditorialBlock variants={reduce ? undefined : lineVariants}>
            {curated.narrative && <><EditorialLabel>이 장소에서 경험하는 것</EditorialLabel><EditorialText>{curated.narrative}</EditorialText></>}
            {curated.experienceMoments?.length ? <><EditorialLabel>걸으며 발견할 장면</EditorialLabel><ExperienceList>{curated.experienceMoments.map((item) => <li key={item}>{item}</li>)}</ExperienceList></> : null}
            {curated.practicalTips?.length ? <><EditorialLabel>방문 전에 알아둘 점</EditorialLabel><ExperienceList>{curated.practicalTips.map((item) => <li key={item}>{item}</li>)}</ExperienceList></> : null}
            {curated.nearbySuggestions?.length ? <><EditorialLabel>함께 살펴보면 좋은 곳</EditorialLabel><EditorialText>{curated.nearbySuggestions.join(' · ')}</EditorialText></> : null}
          </EditorialBlock>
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
    let alive = true;
    setCurating(true);
    void fetchJourneyCuration(explorationId, runId, query ?? null).then(
      (value) => {
        if (!alive) return;
        setCuration(value);
        setCurating(false);
      },
    );
    return () => {
      alive = false;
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
                reason={reasonByPlace.get(place.ref.id) ?? null}
                onOpen={onOpenPlace}
                curated={curated}
                reviews={curation?.reviews?.[place.ref.id]}
                curating={curating}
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
          <p>순위마다 어떤 취향에 잘 맞는지 나란히 정리했어요.</p>
          <ol>
            {rows.map(({ place, index, curated }) => (
              <li key={place.ref.id || index}>
                <b>{index + 1}위</b>
                <span className="n">{place.title}</span>
                <span className="t">
                  {curated?.tasteTitle || categoryLabel(place.category) || ""}
                </span>
              </li>
            ))}
          </ol>
          {curation?.closing && <p className="closing">{curation.closing}</p>}
        </Compare>
      )}
    </Story>
  );
}
