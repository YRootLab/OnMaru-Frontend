import { apiRequest } from '@/lib/api/client';

export type CurationReview = { title: string; snippet: string; author: string; date: string; url: string };

export type CurationPlace = {
  placeId: string;
  rank: number;
  tasteTitle: string;
  vibeTags: string[];
  whyForYou: string;
  highlight: string;
  bestFor: string;
};

export type JourneyCuration = {
  intro: string;
  closing: string;
  places: CurationPlace[];
  reviews: Record<string, CurationReview[]>;
  generated: boolean;
};

const cache = new Map<string, Promise<JourneyCuration | null>>();

/** 검증된 추천 결과에 대한 큐레이션 서술. 실패해도 결과 화면은 그대로 보인다(null). */
export function fetchJourneyCuration(explorationId: string, runId: string, query: string | null): Promise<JourneyCuration | null> {
  const key = `${explorationId}:${runId}`;
  const existing = cache.get(key);
  if (existing) return existing;
  const params = query ? `?query=${encodeURIComponent(query.slice(0, 400))}` : '';
  const promise = apiRequest<JourneyCuration>(
    `/explorations/${encodeURIComponent(explorationId)}/runs/${encodeURIComponent(runId)}/curation${params}`,
    { method: 'GET', cache: 'no-store', retry: false, timeoutMs: 30_000 },
  )
    .then((value) => (value && Array.isArray(value.places) ? value : null))
    .catch(() => null);
  cache.set(key, promise);
  promise.then((value) => { if (!value?.generated) cache.delete(key); });
  return promise;
}
