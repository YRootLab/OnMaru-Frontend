'use client';

import { useEffect, useMemo, useState } from 'react';
import styled from '@emotion/styled';
import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { HugeiconsIcon } from '@hugeicons/react';
import { ArrowUpRight01Icon, Bookmark01Icon } from '@hugeicons/core-free-icons';
import { useBookmarkStore } from '@/features/map/hooks/useBookmarkStore';
import type { PlaceResource } from '../types/exploration.types';

/**
 * 추천 결과를 "사진과 글" 에디토리얼 이야기로 보여 준다(한옥의 사계 SeasonScrollGuide 형식).
 * 리드 문장은 단어 단위로 흘러나오고, 장소 챕터는 사진 → 글 순서로 차례로 드러난다.
 * transform/opacity만 움직이며, 동작 줄이기 설정에서는 정적으로 보인다.
 */

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const ENTER_MS = 0.6;
const STAGGER_S = 0.14;

const CATEGORY_LABELS: Readonly<Record<string, string>> = {
  HANOK: '한옥',
  HANOK_STAY: '한옥스테이',
  HANOK_CAFE: '한옥 카페',
  HANOK_EXPERIENCE: '한옥 체험',
  HISTORIC_SITE: '역사 유적',
  CULTURE_ART: '문화·예술',
  TRADITIONAL_MARKET: '전통시장',
  TRADITIONAL_FOOD: '전통 음식',
  NATURE_SITE: '자연 명소',
  GARDEN_ECOLOGY: '정원·생태',
  LEISURE_ACTIVITY: '레저·체험',
  LOCAL_SCENE: '동네 풍경',
};

const SHORT_REGIONS: Readonly<Record<string, string>> = {
  서울특별시: '서울', 부산광역시: '부산', 대구광역시: '대구', 인천광역시: '인천', 광주광역시: '광주',
  대전광역시: '대전', 울산광역시: '울산', 세종특별자치시: '세종', 경기도: '경기', 강원도: '강원',
  강원특별자치도: '강원', 충청북도: '충북', 충청남도: '충남', 전라북도: '전북', 전북특별자치도: '전북',
  전라남도: '전남', 경상북도: '경북', 경상남도: '경남', 제주특별자치도: '제주',
};

/** 이미지가 없는 장소에 같은 기본 사진을 반복하지 않도록, 장소마다 다른 온이 일러스트를 쓴다. */
const FALLBACK_ART = [
  '/images/character/Oni_total.png',
  '/images/character/Oni_tea.png',
  '/images/character/Oni_sogo.png',
  '/images/character/Oni_today.png',
  '/images/character/Oni_search.png',
];

export function categoryLabel(code: string | null | undefined): string | null {
  if (!code) return null;
  return CATEGORY_LABELS[code.toUpperCase()] ?? (/^[A-Z_]+$/.test(code) ? null : code);
}

export function shortLocation(address: string | null | undefined): string | null {
  if (!address) return null;
  const parts = address.trim().split(/\s+/);
  if (parts.length === 0) return null;
  const region = SHORT_REGIONS[parts[0]] ?? parts[0];
  const district = parts.slice(1).find((part) => /(?:시|군|구)$/.test(part));
  return district ? `${region} · ${district}` : region;
}

/** 이유와 소개가 같은 문장으로 시작하면 소개에서 겹치는 앞부분을 덜어 낸다. */
function dedupeSummary(reason: string | null, summary: string | null | undefined): string | null {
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
  if (place.ref.id) params.set('id', place.ref.id);
  if (place.title) params.set('title', place.title);
  if (place.location?.latitude != null) params.set('lat', String(place.location.latitude));
  if (place.location?.longitude != null) params.set('lng', String(place.location.longitude));
  if (place.address) params.set('addr', place.address);
  if (place.image?.url) params.set('image', place.image.url);
  params.set('mode', 'info');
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

  [data-theme='dark'] & { color: rgba(240, 236, 228, 0.94); }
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
export function StreamingLead({ text, onDone, animate = true }: { text: string; onDone?: () => void; animate?: boolean }) {
  const reduce = useReducedMotion() || !animate;
  const words = useMemo(() => text.split(/(\s+)/).filter((w) => w.length > 0), [text]);
  const [shown, setShown] = useState(reduce ? words.length : 0);

  useEffect(() => {
    if (reduce) { setShown(words.length); onDone?.(); return; }
    setShown(0);
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      setShown(i);
      if (i >= words.length) { clearInterval(timer); onDone?.(); }
    }, 38);
    return () => clearInterval(timer);
    // onDone은 최초 완료 신호만 필요하다.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [words, reduce]);

  const done = shown >= words.length;
  return (
    <LeadText aria-label={text}>
      <span aria-hidden="true">{words.slice(0, shown).join('')}</span>
      {!done && <Caret aria-hidden="true" animate={{ opacity: [1, 0.2, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />}
    </LeadText>
  );
}

/* ---------- 장소 챕터 ---------- */

const Story = styled.div`
  display: grid;
  gap: 28px;
  width: 100%;
`;

const Chapter = styled(motion.article)<{ $flip: boolean }>`
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 26px;
  align-items: center;
  padding: 18px;
  background: #fff;
  border: 1px solid rgba(31, 29, 26, 0.09);
  border-radius: 22px;

  ${({ $flip }) => ($flip ? '& > figure { order: 2; }' : '')}

  [data-theme='dark'] & {
    background: rgba(255, 255, 255, 0.04);
    border-color: rgba(255, 255, 255, 0.1);
  }

  @media (max-width: 760px) {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 14px;
    & > figure { order: 0; }
  }
`;

const Figure = styled(motion.figure)<{ $fallback: boolean }>`
  position: relative;
  margin: 0;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 16px;
  background: ${({ $fallback }) => ($fallback ? 'linear-gradient(160deg, #f6efe4 0%, #efe3d2 55%, #e7d6c0 100%)' : '#eee')};

  img {
    width: 100%;
    height: 100%;
    object-fit: ${({ $fallback }) => ($fallback ? 'contain' : 'cover')};
    padding: ${({ $fallback }) => ($fallback ? '14%' : '0')};
    transition: transform 900ms cubic-bezier(0.22, 1, 0.36, 1);
  }

  &:hover img { transform: scale(1.035); }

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
    img { transition: none; }
    &:hover img { transform: none; }
  }
`;

const Body = styled(motion.div)`
  display: grid;
  gap: 10px;
  min-width: 0;
`;

const Index = styled.span`
  font-variant-numeric: tabular-nums;
  color: #c4572a;
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.04em;
`;

const PlaceName = styled.h3`
  margin: 0;
  font-size: 24px;
  line-height: 1.3;
  color: #1f1d1a;
  letter-spacing: -0.02em;
  word-break: keep-all;

  [data-theme='dark'] & { color: #f5f1ea; }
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

  [data-theme='dark'] & { color: rgba(240, 236, 228, 0.7); .chip { color: inherit; border-color: rgba(255,255,255,0.18); } }
`;

const WhyLabel = styled.p`
  margin: 4px 0 0;
  color: #1f1d1a;
  font-size: 14px;
  font-weight: 700;

  [data-theme='dark'] & { color: #f5f1ea; }
`;

const Why = styled.p`
  margin: 0;
  color: #2b2925;
  font-size: 16px;
  line-height: 1.7;
  word-break: keep-all;

  [data-theme='dark'] & { color: rgba(240, 236, 228, 0.88); }
`;

const More = styled.p<{ $open: boolean }>`
  margin: 0;
  color: #55555a;
  font-size: 15px;
  line-height: 1.7;
  word-break: keep-all;
  ${({ $open }) => ($open ? '' : 'display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;')}

  [data-theme='dark'] & { color: rgba(240, 236, 228, 0.66); }
`;

const Actions = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 6px;

  a, button {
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
    transition: background-color 160ms ease, border-color 160ms ease;
  }
  a:hover, button:hover { background: rgba(196, 87, 42, 0.07); border-color: rgba(196, 87, 42, 0.35); }
  button[aria-pressed='true'] { background: rgba(196, 87, 42, 0.12); border-color: rgba(196, 87, 42, 0.5); color: #9a3f19; }
  .linklike { padding: 0; border: 0; color: #55555a; font-size: 14px; text-decoration: underline; }
  .linklike:hover { background: none; }

  [data-theme='dark'] & { a, button { color: #f5f1ea; border-color: rgba(255,255,255,0.18); } }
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
}: {
  place: PlaceResource;
  index: number;
  reason: string | null;
  onOpen?: () => void;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const isBookmarked = useBookmarkStore((s) => s.isBookmarked(place.ref.id));
  const toggleBookmark = useBookmarkStore((s) => s.toggleBookmark);
  const hasImage = Boolean(place.image?.url);
  const art = hasImage ? place.image!.url : FALLBACK_ART[index % FALLBACK_ART.length];
  const location = shortLocation(place.address);
  const category = categoryLabel(place.category);
  const extra = dedupeSummary(reason, place.summary);

  return (
    <Chapter
      $flip={index % 2 === 1}
      custom={index}
      variants={reduce ? undefined : chapterVariants}
      initial={reduce ? false : 'hidden'}
      whileInView="show"
      viewport={{ once: true, amount: 0.25 }}
      aria-label={`${index + 1}번째 추천 ${place.title}`}
    >
      <Figure $fallback={!hasImage} variants={reduce ? undefined : figureVariants}>
        <img src={art} alt={hasImage ? place.image?.alt || place.title : ''} loading="lazy" />
        {!hasImage && <figcaption>사진 준비 중</figcaption>}
      </Figure>
      <Body variants={reduce ? undefined : bodyVariants}>
        <motion.div variants={reduce ? undefined : lineVariants}>
          <Index>{String(index + 1).padStart(2, '0')}</Index>
        </motion.div>
        <motion.div variants={reduce ? undefined : lineVariants}>
          <PlaceName>{place.title}</PlaceName>
        </motion.div>
        {(category || location) && (
          <motion.div variants={reduce ? undefined : lineVariants}>
            <Meta>
              {category && <span className="chip">{category}</span>}
              {location && <span>{location}</span>}
            </Meta>
          </motion.div>
        )}
        {reason && (
          <motion.div variants={reduce ? undefined : lineVariants}>
            <WhyLabel>온이가 고른 이유</WhyLabel>
            <Why>{reason}</Why>
          </motion.div>
        )}
        {extra && (
          <motion.div variants={reduce ? undefined : lineVariants}>
            <More $open={open}>{extra}</More>
          </motion.div>
        )}
        <motion.div variants={reduce ? undefined : lineVariants}>
          <Actions>
            <a href={mapHref(place)} target="_blank" rel="noopener noreferrer" onClick={() => onOpen?.()}>
              지도에서 보기 <HugeiconsIcon icon={ArrowUpRight01Icon} size={15} aria-hidden="true" />
            </a>
            <button
              type="button"
              aria-pressed={isBookmarked}
              onClick={() => toggleBookmark({
                id: place.ref.id,
                name: place.title,
                category: place.category,
                image: place.image?.url,
                lat: place.location?.latitude,
                lng: place.location?.longitude,
              })}
            >
              <HugeiconsIcon icon={Bookmark01Icon} size={15} fill={isBookmarked ? 'currentColor' : 'none'} aria-hidden="true" />
              {isBookmarked ? '저장됨' : '저장'}
            </button>
            {extra && extra.length > 90 && (
              <button type="button" className="linklike" onClick={() => setOpen((v) => !v)}>
                {open ? '접기' : '더 읽기'}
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
}: {
  lead: string | null;
  places: PlaceResource[];
  reasonByPlace: ReadonlyMap<string, string>;
  onOpenPlace?: () => void;
  /** 방금 도착한 답만 흘려 보낸다. 지난 대화는 바로 보여 준다. */
  animate?: boolean;
}) {
  const reduce = useReducedMotion() || !animate;
  const [leadDone, setLeadDone] = useState(!lead || Boolean(reduce));

  return (
    <Story>
      {lead && <StreamingLead text={lead} animate={!reduce} onDone={() => setLeadDone(true)} />}
      {leadDone && places.map((place, index) => (
        <PlaceChapter
          key={place.ref.id || index}
          place={place}
          index={index}
          reason={reasonByPlace.get(place.ref.id) ?? null}
          onOpen={onOpenPlace}
        />
      ))}
    </Story>
  );
}
