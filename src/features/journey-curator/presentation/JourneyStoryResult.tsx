"use client";
import { useLocale } from "next-intl";
import { motion, useReducedMotion } from "framer-motion";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon, Bookmark01Icon } from "@hugeicons/core-free-icons";
import { useBookmarkStore } from "@/features/map/public/stores";
import { EligibleStampCheckInLink, useStampEligibilityBatch } from "@/features/stamp/public/activity";
import type { PlaceResource } from "../types/exploration.types";
import { subscribeToCuration, type CurationPlace, type CurationReview } from "../curationSource";
import { categoryLabel, chapterText, mapHref, requestedPlaceCount, storyRows } from "./story/storyModel";
import { ChapterEditorial, PlaceRecommendation, withHighlights } from "./story/ChapterEditorial";
import { PlaceGallery, usePlaceGallery } from "./story/PlaceGallery";
import { NearbyPlaces } from "./story/NearbyPlaces";
import { StreamingLead } from "./story/StreamingLead";
import { useChapterReveal, useJourneyCuration } from "./story/useJourneyCuration";
import { EASE_OUT, ENTER_MS, bodyVariants, chapterVariants, lineVariants } from "./story/storyMotion";
import {
  Chapter,
  Body,
  PlaceName,
  Meta,
  Address,
  Description,
  PlaceDetails,
  Actions,
  Recovery,
} from "./story/chapter.styles";
import {
  Story,
  PlaceSteps,
  PendingRecommendation,
  Intro,
  Compare,
} from "./story/result.styles";

export { StreamingLead };
export { categoryLabel, shortLocation } from "./story/storyModel";

function PlaceChapter({
  place,
  index,
  total,
  reason,
  onOpen,
  curated,
  reviews,
  stampEligible,
  recovery,
  english = false,
}: {
  place: PlaceResource;
  index: number;
  total: number;
  reason: string | null;
  onOpen?: () => void;
  curated?: CurationPlace;
  reviews?: CurationReview[];
  stampEligible?: boolean;
  recovery?: React.ReactNode;
  english?: boolean;
}) {
  const reduce = useReducedMotion();
  const gallery = usePlaceGallery(place);
  const { hasImage } = gallery;
  const isBookmarked = useBookmarkStore((s) => s.isBookmarked(place.ref.id));
  const toggleBookmark = useBookmarkStore((s) => s.toggleBookmark);
  const text = chapterText(place, reason, curated, reviews, english ? "en" : "ko");
  const { location, category, extra, showOriginal, phrases } = text;

  return (
    <Chapter
      $flip={index % 2 === 1}
      $hasImage={hasImage}
      custom={index}
      variants={reduce ? undefined : chapterVariants}
      initial={reduce ? false : "hidden"}
      animate="show"
      id={`journey-place-${index + 1}`}
      aria-label={english ? `Recommendation ${index + 1}: ${place.title}` : `${index + 1}번째 추천 ${place.title}`}
      >
      <div data-chapter-rule>
        <span className="position" role="img" aria-label={english ? `Recommendation ${index + 1} of ${total}` : `추천 ${index + 1}번째, 전체 ${total}곳`}>
          {String(index + 1).padStart(2, "0")}
          <small>/{String(total).padStart(2, "0")}</small>
        </span>
        <PlaceName>
              <a
                href={`https://search.naver.com/search.naver?query=${encodeURIComponent([location?.split(" · ").join(" "), place.title].filter(Boolean).join(" "))}`}
                target="_blank"
                rel="noopener noreferrer"
                title={english ? `Search Naver for ${place.title}` : `네이버에서 ${place.title} 검색`}
              >
                {place.title}
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={18} aria-hidden="true" />
              </a>
            </PlaceName>
      </div>
      {hasImage && <PlaceGallery english={english} place={place} index={index} reduce={reduce} gallery={gallery} />}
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
              <summary>{english ? "About this place (original)" : "장소 소개"}</summary>
              <Description>{withHighlights(extra, phrases)}</Description>
            </PlaceDetails>
          ))}
        </motion.div>
        {place.location && <NearbyPlaces english={english} key={place.ref.id} place={place} point={place.location} />}
        <PlaceRecommendation curated={curated} text={text} reduce={reduce} reason={reason} />
        <div>
          {recovery}
          <Actions>
            {stampEligible && <EligibleStampCheckInLink english={english} placeId={place.ref.id} />}
            <a
              href={mapHref(place, english ? "en" : "ko")}
              onClick={() => onOpen?.()}
            >
              {english ? "View on map" : "지도에서 보기"}{" "}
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
              {english ? (isBookmarked ? "Saved" : "Save") : (isBookmarked ? "저장됨" : "저장")}
            </button>
          </Actions>
        </div>
      </Body>
      <ChapterEditorial placeId={place.ref.id} curated={curated} reviews={reviews} text={text} reduce={reduce} />

    </Chapter>
  );
}

/**
 * 추천 결과를 "사진과 글" 에디토리얼 이야기로 보여 준다(한옥의 사계 SeasonScrollGuide 형식).
 * 리드 문장은 단어 단위로 흘러나오고, 장소 챕터는 사진 → 글 순서로 차례로 드러난다.
 * transform/opacity만 움직이며, 동작 줄이기 설정에서는 정적으로 보인다.
 */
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
  const locale = useLocale();
  const english = locale === "en";
  const reduce = useReducedMotion() || !animate;
  const { curation, curating, repairing, canRetry, retry } = useJourneyCuration(subscribeToCuration, explorationId, runId, query, locale);
  const { items: eligibility } = useStampEligibilityBatch(places.map(({ ref }) => ref.id));
  const eligiblePlaceIds = new Set(eligibility.filter((item) => item.eligible).map((item) => item.placeId));
  const { rows, ready } = storyRows(places, curation?.places ?? [], curating);
  const displayLead = curation?.intro ? null : english ? `I found ${rows.length} places for your trip. Let’s explore what makes each one special.` : lead;
  const { leadDone, setLeadDone, visibleCount } = useChapterReveal(displayLead, Boolean(reduce), ready);
  const requested = requestedPlaceCount(query);
  const showCompare = Boolean(
    curation?.generated && rows.some((r) => r.curated?.tasteTitle),
  );

  return (
    <>
    <Story aria-label={english ? "Recommended places" : "추천 장소"}>
      {english && <p role="note">AI-generated travel guidance in English. Visitor reviews and original audio may use their source language.</p>}
      {displayLead && (
        <StreamingLead
          text={displayLead}
          animate={!reduce}
          onDone={() => setLeadDone(true)}
        />
      )}
      {leadDone && requested > rows.length && rows.length > 0 && (
        <Description role="status">
          {english ? `Found ${rows.length} of the ${requested} requested places. Try nearby regions for more options.` : `요청하신 ${requested}곳 중 ${rows.length}곳을 찾았어요. 더 필요하면 근처 지역까지 넓혀서 물어보세요.`}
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
        <PlaceSteps aria-label={english ? "Recommended place sequence" : "추천 장소 순서"}>
          {rows.slice(0, visibleCount).map(({ place, index, curated }) => (
            <PlaceChapter
              key={place.ref.id || index}
              place={place}
              index={index}
              total={rows.length}
              reason={reasonByPlace.get(place.ref.id) ?? null}
              onOpen={onOpenPlace}
              english={english}
              curated={curated}
              reviews={curation?.reviews?.[place.ref.id]}
              recovery={!curated && !curating && explorationId && runId && index < (curation?.expectedPlaces ?? 5) && (
                <Recovery role="status">
                  {repairing ? (english ? "Loading missing descriptions…" : "빠진 설명을 다시 불러오고 있어요.") : (
                    <>
                      <span>{english ? "The description could not be loaded." : "이 장소의 상세 설명을 불러오지 못했어요."}</span>
                      {(curation?.retryableRanks?.includes(index + 1) ?? true) && (
                        <button type="button" disabled={!canRetry} onClick={retry}>
                          {english ? (canRetry ? "Retry description" : "Retry available shortly") : (canRetry ? "빠진 설명 다시 받기" : "잠시 후 재시도 가능")}
                        </button>
                      )}
                    </>
                  )}
                </Recovery>
              )}
              stampEligible={eligiblePlaceIds.has(place.ref.id)}
            />
          ))}
        </PlaceSteps>
      )}
      {leadDone && visibleCount < rows.length && (
        <PendingRecommendation role="status">
          {visibleCount === 0
            ? (english ? "Introducing your first place" : "첫 번째 장소를 소개할게요")
            : (english ? `Loading the next place · ${visibleCount + 1}/${rows.length}` : `다음 장소를 불러오고 있어요 · ${visibleCount + 1}/${rows.length}`)}
        </PendingRecommendation>
      )}
      {leadDone && !curating && visibleCount >= rows.length && showCompare && (
        <Compare
          aria-label={english ? "Compare recommended places" : "추천 장소 한눈에 비교"}
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: ENTER_MS, ease: EASE_OUT }}
        >
          <h3>{english ? "Compare places" : "한눈에 비교"}</h3>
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
