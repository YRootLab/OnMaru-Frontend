import { apiRequest } from '@/lib/api/client';
import { resolveJourneyEventsUrl } from './journeyApi';

export type CurationReview = { title: string; snippet: string; author: string; date: string; url: string };

export type CurationPlace = {
  placeId: string;
  rank: number;
  tasteTitle: string;
  vibeTags: string[];
  whyForYou: string;
  highlight: string;
  bestFor: string;
  editorialLead?: string;
  storyParagraphs?: string[];
  narrative?: string;
  experienceMoments?: string[];
  practicalTips?: string[];
  nearbySuggestions?: string[];
  /** Google Search grounding 출처(설정 시). 약관상 searchEntryPoint와 함께 표시한다. */
  /** LLM이 고른 핵심 구절(본문에 글자 그대로 있음). 형광 밑줄로 표시한다. */
  keyPhrases?: string[];
  sources?: { title: string; url: string }[];
  searchEntryPoint?: string;
};

export type JourneyCuration = {
  intro: string;
  closing: string;
  places: CurationPlace[];
  reviews: Record<string, CurationReview[]>;
  generated: boolean;
};

const shouldUseJourneyFixture = (id: string) => process.env.NODE_ENV !== 'production'
  && process.env.NEXT_PUBLIC_JOURNEY_REAL_API !== 'true' && id.startsWith('exp-');

const cache = new Map<string, Promise<JourneyCuration | null>>();

/** 검증된 추천 결과에 대한 큐레이션 서술. 실패해도 결과 화면은 그대로 보인다(null). */
export function fetchJourneyCuration(explorationId: string, runId: string, query: string | null): Promise<JourneyCuration | null> {
  const key = `${explorationId}:${runId}`;
  const existing = cache.get(key);
  if (existing) return existing;
  const params = query ? `?query=${encodeURIComponent(query.slice(0, 400))}` : '';
  if (shouldUseJourneyFixture(explorationId)) {
    const promise = Promise.resolve<JourneyCuration>({
      generated: true,
      intro: '장소의 이름만 나열하지 않고, 왜 이 여정에 어울리는지와 현장에서 무엇을 느낄 수 있는지를 함께 엮었어요.',
      closing: '사진과 운영 정보는 방문 전에 원문에서 한 번 더 확인해 주세요.',
      places: [
        { placeId: 'mock-bukchon', rank: 1, tasteTitle: '골목의 결을 천천히 읽는 시간', vibeTags: ['고즈넉함', '도보 중심'], whyForYou: '사람이 붐비는 명소보다 낮은 담장과 생활의 흔적을 가까이서 보고 싶은 요청에 잘 맞아요.', highlight: '한옥의 처마선과 골목의 높낮이가 시야를 천천히 바꿔요.', bestFor: '조용한 산책과 건축의 디테일을 좋아하는 분', editorialLead: '북촌은 유명한 풍경을 확인하는 곳이라기보다, 골목의 높이와 빛이 바뀌는 속도를 따라 걷는 곳이에요.', storyParagraphs: ['큰길에서 한 걸음만 벗어나면 낮은 담장과 처마선이 시야를 나눠요. 같은 한옥이라도 햇빛이 닿는 방향과 골목의 굴곡에 따라 전혀 다른 표정으로 보입니다.', '오전이나 해 질 무렵에 천천히 걸으면 관광지의 윤곽보다 생활의 소리가 먼저 가까워져요. 오래 머물기보다 한두 번 멈춰 골목을 바라보는 방식이 이곳의 분위기와 잘 맞습니다.'], narrative: '이곳은 사진 한 장보다 골목을 걷는 속도 자체가 기억에 남는 장소예요.', experienceMoments: ['처마와 담장이 만드는 프레임을 따라 걷기', '큰길에서 한 걸음 벗어나 생활 골목의 소리 듣기'], practicalTips: ['오전이나 해 질 무렵처럼 빛이 낮은 시간에 방문하기', '주거 공간이 섞여 있어 조용히 걷기'], nearbySuggestions: ['작은 전시 공간', '전통 찻집'] },
        { placeId: 'mock-hanok-cafe', rank: 2, tasteTitle: '마루에 앉아 호흡을 늦추는 시간', vibeTags: ['차 한 잔', '머무름'], whyForYou: '걷는 중간에 풍경을 정리하고 오래 머물 수 있는 장소를 찾는 흐름에 어울려요.', highlight: '실내와 마당 사이의 경계가 느슨해 날씨의 변화를 가까이 느낄 수 있어요.', bestFor: '산책 사이에 조용한 쉼표가 필요한 분', narrative: '무언가를 많이 하지 않아도 공간의 온도와 빛이 여행의 장면을 만들어 줘요.', experienceMoments: ['마루와 마당 사이에서 빛의 변화를 관찰하기', '차를 마시며 다음 동선을 천천히 고르기'], practicalTips: ['머무는 시간을 30분 이상 여유 있게 잡기'], nearbySuggestions: ['전통 공방', '골목 서점'] },
        { placeId: 'mock-garden', rank: 3, tasteTitle: '지역의 시간을 풍경으로 만나는 곳', vibeTags: ['정원', '느린 관찰'], whyForYou: '하루의 마지막에 말보다 풍경으로 여행을 정리하고 싶은 분께 좋아요.', highlight: '오래된 나무와 마당의 빈 공간이 걷는 호흡을 자연스럽게 늦춰요.', bestFor: '혼자 걷거나 여행을 기록하고 싶은 분', narrative: '도착보다 머무는 시간이 중요한 장소라서 여정의 끝에 배치했어요.', experienceMoments: ['정원의 빈 공간을 바라보며 잠시 멈추기', '오늘 본 장면을 짧게 기록하기'], practicalTips: ['방문 전 운영 시간과 휴무일 확인하기'], nearbySuggestions: ['지역 문화유산', '작은 식당'] },
      ],
      reviews: {},
    });
    cache.set(key, promise);
    return promise;
  }
  const promise = apiRequest<JourneyCuration>(
    `/explorations/${encodeURIComponent(explorationId)}/runs/${encodeURIComponent(runId)}/curation${params}`,
    { method: 'GET', cache: 'no-store', retry: false, timeoutMs: 42_000 },
  )
    .then((value) => (value && Array.isArray(value.places) ? value : null))
    .catch(() => null);
  cache.set(key, promise);
  promise.then((value) => { if (!value?.generated) cache.delete(key); });
  return promise;
}

export type CurationStreamUpdate = { curation: JourneyCuration; done: boolean };

const streamed = new Map<string, JourneyCuration>();

/**
 * 장소별 큐레이션을 SSE로 받는다. 장소가 하나 완성될 때마다 onUpdate가 불린다.
 * 스트림이 열리지 않거나 장소 하나 없이 끊기면 기존 GET 한 번으로 대신한다.
 */
export function streamJourneyCuration(
  explorationId: string,
  runId: string,
  query: string | null,
  onUpdate: (update: CurationStreamUpdate) => void,
  createEventSource?: (url: string) => EventSource,
): () => void {
  const key = `${explorationId}:${runId}`;
  const done = streamed.get(key);
  if (done) {
    onUpdate({ curation: done, done: true });
    return () => {};
  }
  if ((shouldUseJourneyFixture(explorationId)) || (!createEventSource && typeof EventSource === 'undefined')) {
    let alive = true;
    void fetchJourneyCuration(explorationId, runId, query).then((value) => {
      if (alive) onUpdate({ curation: value ?? emptyCuration(), done: true });
    });
    return () => { alive = false; };
  }

  const params = query ? `?query=${encodeURIComponent(query.slice(0, 400))}` : '';
  const url = resolveJourneyEventsUrl(
    `/api/v1/explorations/${encodeURIComponent(explorationId)}/runs/${encodeURIComponent(runId)}/curation/stream${params}`,
  );
  const state: JourneyCuration = emptyCuration();
  let closed = false;
  let source: EventSource | null = null;
  let hasOverview = false;
  let hasReviews = false;
  const emit = (finished: boolean, cacheable = false) => {
    if (closed) return;
    const snapshot: JourneyCuration = { ...state, places: [...state.places].sort((a, b) => a.rank - b.rank) };
    // 구버전 프록시가 후기를 마지막에 보내도 이미 읽는 장소에 뒤늦게 끼워 넣지 않는다.
    if (!finished) {
      if (!hasOverview || !hasReviews) snapshot.places = [];
      const gap = snapshot.places.findIndex((place, index) => place.rank !== index + 1);
      if (gap >= 0) snapshot.places = snapshot.places.slice(0, gap);
    }
    if (cacheable && snapshot.generated) streamed.set(key, snapshot);
    onUpdate({ curation: snapshot, done: finished });
  };
  const close = () => { closed = true; source?.close(); };
  const fallback = () => {
    source?.close();
    if (closed) return;
    void fetchJourneyCuration(explorationId, runId, query).then((value) => {
      if (closed) return;
      if (value) Object.assign(state, value);
      emit(true);
      closed = true;
    });
  };
  const parse = (event: Event) => {
    try { return JSON.parse((event as MessageEvent<string>).data); } catch { return null; }
  };

  try {
    source = createEventSource ? createEventSource(url) : new EventSource(url, { withCredentials: true });
  } catch {
    fallback();
    return close;
  }
  source.addEventListener('overview', (event) => {
    const data = parse(event);
    if (data) { hasOverview = true; state.intro = data.intro ?? ''; state.closing = data.closing ?? ''; emit(false); }
  });
  source.addEventListener('place', (event) => {
    const place = parse(event) as CurationPlace | null;
    if (!place?.placeId) return;
    state.places = [...state.places.filter((p) => p.placeId !== place.placeId), place];
    state.generated = true;
    emit(false);
  });
  source.addEventListener('reviews', (event) => {
    const data = parse(event);
    if (data) { hasReviews = true; state.reviews = data; emit(false); }
  });
  source.addEventListener('done', (event) => {
    const data = parse(event);
    state.generated = Boolean(data?.generated) || state.places.length > 0;
    source?.close();
    emit(true, true);
    closed = true;
  });
  source.addEventListener('error', () => {
    if (closed) return;
    // 장소를 하나도 못 받았으면 GET으로 대신하고, 일부라도 받았으면 받은 만큼으로 마무리한다.
    if (state.places.length === 0) fallback();
    else { source?.close(); emit(true); closed = true; }
  });
  return close;
}

function emptyCuration(): JourneyCuration {
  return { intro: '', closing: '', places: [], reviews: {}, generated: false };
}


/* 큐레이션을 쓰는 동안(스트림이 열려 있는 동안) 새 질문 전송을 막기 위한 작은 전역 상태. */
let activeCurations = 0;
const busyListeners = new Set<() => void>();
function setBusy(delta: number) {
  activeCurations = Math.max(0, activeCurations + delta);
  busyListeners.forEach((listener) => listener());
}
export function subscribeCurationBusy(listener: () => void): () => void {
  busyListeners.add(listener);
  return () => busyListeners.delete(listener);
}
export function isCurationBusy(): boolean {
  return activeCurations > 0;
}
/** 진행 중인 큐레이션을 표시하고, 끝나면 호출할 해제 함수를 돌려준다. */
export function markCurationBusy(): () => void {
  let released = false;
  setBusy(1);
  return () => {
    if (released) return;
    released = true;
    setBusy(-1);
  };
}
