import { currentApiLocale } from '@/shared/utils/apiLocale';
import type { JourneyBoard, PlaceResource, ResourceRef } from '../types/exploration.types';
import type { HanokDoganEntry, NearbyAudioStory, NearbyFoodPlace } from '../types/enrichment.types';

export interface ExplorationDiff {
  keptRefs: ResourceRef[];
  addedRefs: ResourceRef[];
  removedRefs: ResourceRef[];
}

export interface ExplorationResult {
  board: JourneyBoard;
  aiGenerated: boolean;
  hanokDogan: HanokDoganEntry[];
  nearbyAudio: NearbyAudioStory[];
  nearbyFood: NearbyFoodPlace[];
  diff: ExplorationDiff | null;
}

export type ExplorationFetchResult =
  | ({ ok: true } & ExplorationResult)
  | { ok: false; message: string; retryable: boolean };

export interface ExploreRefineOptions {
  pinnedPlaces: PlaceResource[];
  previousPlaceIds: string[];
  previousRegionId: string;
}

function mockExploration(query: string): ExplorationFetchResult {
  const region = query.match(/서울|경주|전주|부산|제주/)?.[0] ?? '서울';
  const places: PlaceResource[] = [
    { ref: { type: 'PLACE', id: 'mock-bukchon' }, title: `${region} 조용한 한옥길`, category: 'HANOK', regionRef: { type: 'REGION', id: `mock-${region}` }, summary: '낮은 담장과 오래된 골목을 천천히 걷기 좋은 장소예요.', image: null, images: [], location: null, address: `${region} 종로구 북촌 일대`, sourceRefs: ['MOCK'], unavailableFields: ['IMAGE'] },
    { ref: { type: 'PLACE', id: 'mock-hanok-cafe' }, title: `${region} 고요한 한옥 카페`, category: 'HANOK_CAFE', regionRef: { type: 'REGION', id: `mock-${region}` }, summary: '차 한 잔을 마시며 기와와 마당의 결을 느껴보세요.', image: { url: '/images/about/1-harmony.jpg', alt: '한옥 공간', sourceName: 'OnMaru 목데이터' }, location: null, address: `${region} 전통문화 거리`, sourceRefs: ['MOCK'], unavailableFields: [] },
    { ref: { type: 'PLACE', id: 'mock-garden' }, title: `${region} 오래된 정원`, category: 'GARDEN_ECOLOGY', regionRef: { type: 'REGION', id: `mock-${region}` }, summary: '사람이 붐비지 않는 시간에 풍경을 오래 바라보기 좋아요.', image: { url: '/images/about/2-ondol.jpg', alt: '온돌과 마루 공간', sourceName: 'OnMaru 목데이터' }, location: null, address: `${region} 문화유산 주변`, sourceRefs: ['MOCK'], unavailableFields: [] },
  ];
  const refs = places.map((place) => ({ placeRef: place.ref, reason: '조용히 머물며 지역의 결을 느끼기 좋은 곳이라 골랐어요.', evidenceRefs: ['mock-evidence'], relationRefs: [], constraintChecks: [] }));
  return { ok: true, board: { title: `${region} 여행`, querySummary: query, regionRef: { type: 'REGION', id: `mock-${region}` }, candidates: refs, legs: [], resources: places, relations: [], evidence: [{ id: 'mock-evidence', kind: 'EDITORIAL_NOTE', sourceName: 'OnMaru 목데이터', sourceUrl: null, sourceRevision: null, summary: '로컬 UI 확인용 목데이터입니다.', asOf: null }] }, aiGenerated: false, hanokDogan: [], nearbyAudio: [], nearbyFood: [], diff: null };
}









export async function fetchExplorationBoard(
  query: string,
  refine?: ExploreRefineOptions,
): Promise<ExplorationFetchResult> {
  try {
    const res = await fetch('/api/journey-curator/explore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept-Language': currentApiLocale() },
      body: JSON.stringify({
        query,
        ...(refine
          ? {
              mode: 'REFINE',
              pinnedPlaces: refine.pinnedPlaces,
              previousPlaceIds: refine.previousPlaceIds,
              previousRegionId: refine.previousRegionId,
            }
          : {}),
      }),
    });
    const data = await res.json();

    if (data?.error || !data?.board) {
      console.warn('[fetchExplorationBoard] error response:', data?.error);
      if (process.env.NODE_ENV !== 'production') return mockExploration(query);
      return {
        ok: false,
        message: data?.error?.message || '실제 장소를 찾지 못했어요.',
        retryable: data?.error?.retryable ?? true,
      };
    }

    return {
      ok: true,
      board: data.board as JourneyBoard,
      aiGenerated: Boolean(data.aiGenerated),
      hanokDogan: data.hanokDogan ?? [],
      nearbyAudio: data.nearbyAudio ?? [],
      nearbyFood: data.nearbyFood ?? [],
      diff: data.diff ?? null,
    };
  } catch (err) {
    console.warn('[fetchExplorationBoard] network/parse error:', err);
    if (process.env.NODE_ENV !== 'production') return mockExploration(query);
    return { ok: false, message: '연결이 원활하지 않아요. 잠시 후 다시 시도해 주세요.', retryable: true };
  }
}
