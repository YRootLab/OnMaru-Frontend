import type { CurationPlace, CurationReview } from "../../curationSource";
import type { PlaceResource } from "../../types/exploration.types";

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

const ENGLISH_CATEGORIES: Record<string,string> = {HANOK:"Hanok",HANOK_STAY:"Hanok stay",HANOK_CAFE:"Hanok café",HANOK_EXPERIENCE:"Hanok experience",HISTORIC_SITE:"Historic site",CULTURE_ART:"Culture & art",TRADITIONAL_MARKET:"Traditional market",TRADITIONAL_FOOD:"Traditional food",NATURE_SITE:"Nature",GARDEN_ECOLOGY:"Gardens & ecology",LEISURE_ACTIVITY:"Activities",LOCAL_SCENE:"Local life"};

export function categoryLabel(code: string | null | undefined, locale = "ko"): string | null {
  if (!code) return null;
  if(locale === "en" && ENGLISH_CATEGORIES[code.toUpperCase()]) return ENGLISH_CATEGORIES[code.toUpperCase()];
  return (
    CATEGORY_LABELS[code.toUpperCase()] ??
    (/^[A-Z_]+$/.test(code) ? null : code)
  );
}

export function shortLocation(
  address: string | null | undefined,
  locale = "ko",
): string | null {
  if (!address) return null;
  if(locale === "en") return address.split(",").slice(-2).map(v => v.trim()).join(", ");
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

export function mapHref(place: PlaceResource, locale = "ko"): string {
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
  return `${locale === "en" ? "/en" : ""}/map?${params.toString()}`;
}

export function chapterText(
  place: PlaceResource,
  reason: string | null,
  curated?: CurationPlace,
  reviews?: CurationReview[],
  locale = "ko",
) {
  const location = shortLocation(place.address, locale);
  const category = categoryLabel(place.category, locale);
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
  return {
    location, category, extra, highlights, showOriginal, phrases,
    hasDeepStory, hasGuide, hasDeepAside,
  };
}

export function requestedPlaceCount(query?: string | null) {
  const countMatches = [...(query ?? "").matchAll(/(?:^|[^0-9])([1-9]\d?)\s*곳(?=만|을|이|으로|\s|[.?!,]|$)/g)];
  return countMatches.length === 1 ? Number(countMatches[0][1]) : 0;
}

export function storyRows(places: PlaceResource[], curatedPlaces: CurationPlace[], curating: boolean) {
  const byPlace = new Map(curatedPlaces.map((p) => [p.placeId, p]));
  const rows = places.map((place, index) => ({
    place,
    index,
    curated: byPlace.get(place.ref.id),
  }));
  // 원본 추천 순서를 유지한다. 종료 시 누락된 설명은 기본 장소 정보로 대체한다.
  const missing = rows.findIndex(row => !row.curated);
  const ready = curating && missing >= 0 ? missing : rows.length;
  return { rows, ready };
}
