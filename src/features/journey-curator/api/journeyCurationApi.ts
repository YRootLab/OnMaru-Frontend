import { currentApiLocale } from '@/shared/utils/apiLocale';
import { apiRequest } from '@/shared/api';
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
  status?: 'COMPLETE' | 'PARTIAL' | 'FAILED';
  expectedPlaces?: number;
  failedRanks?: number[];
  retryableRanks?: number[];
};

function complete(value: JourneyCuration | null) {
  return value?.status === 'COMPLETE' && value.generated &&
    value.expectedPlaces === value.places.length &&
    value.places.every((p, i) => p.rank === i + 1);
}

const cache = new Map<string, Promise<JourneyCuration | null>>();

/** 검증된 추천 결과에 대한 큐레이션 서술. 실패해도 결과 화면은 그대로 보인다(null). */
export function fetchJourneyCuration(explorationId: string, runId: string, query: string | null): Promise<JourneyCuration | null> {
  const key = `${explorationId}:${runId}:${currentApiLocale()}`;
  const existing = cache.get(key);
  if (existing) return existing;
  const params = `?locale=${currentApiLocale()}${query ? `&query=${encodeURIComponent(query.slice(0, 400))}` : ''}`;

  const promise = apiRequest<JourneyCuration>(
    `/explorations/${encodeURIComponent(explorationId)}/runs/${encodeURIComponent(runId)}/curation${params}`,
    { method: 'GET', cache: 'no-store', retry: false, timeoutMs: 42_000 },
  )
    .then((value) => (value && Array.isArray(value.places) ? value : null))
    .catch(() => null);
  cache.set(key, promise);
  promise.then((value) => { if (!complete(value)) cache.delete(key); });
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
  const key = `${explorationId}:${runId}:${currentApiLocale()}`;
  const done = streamed.get(key);
  if (done) {
    onUpdate({ curation: done, done: true });
    return () => {};
  }
  if ((!createEventSource && typeof EventSource === 'undefined')) {
    let alive = true;
    void fetchJourneyCuration(explorationId, runId, query).then((value) => {
      if (alive) onUpdate({ curation: value ?? emptyCuration(), done: true });
    });
    return () => { alive = false; };
  }

  const params = `?locale=${currentApiLocale()}${query ? `&query=${encodeURIComponent(query.slice(0, 400))}` : ''}`;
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
    if (cacheable && complete(snapshot)) streamed.set(key, snapshot);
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
    state.status = data?.status;
    state.expectedPlaces = data?.expectedPlaces;
    state.failedRanks = Array.isArray(data?.failedRanks) ? data.failedRanks : undefined;
    state.retryableRanks = Array.isArray(data?.retryableRanks) ? data.retryableRanks : undefined;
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
