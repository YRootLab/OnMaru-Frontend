import type { ExplorationTurn } from "../../domain/conversation";
import type { BentoJourneyPlan } from "../../types/journey.types";
import type { JourneyBoard, JourneyCandidate, PlaceResource } from "../../types/exploration.types";
import { getAnswerFallbackCopy } from "../../domain/journeyStepCopy";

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
      .map((c: JourneyCandidate & { place?: PlaceResource }) => {
        if (c.place) return c.place;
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
  const bento: Partial<BentoJourneyPlan> = board;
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
    bento.routeCard.stops.forEach((stop, idx) => {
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

export function buildAnswerModel(turn: ExplorationTurn) {
  const { response } = turn;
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
  const legacyBoard: Partial<BentoJourneyPlan> | null = response.board;
  const textSummary =
    response.summary ||
    response.board?.querySummary ||
    legacyBoard?.tagline ||
    response.board?.title ||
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
  return { places, needStateLabels, reasonByPlace, textSummary, storyLead, evidenceSources };
}
