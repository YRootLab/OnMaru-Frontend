import { publishedSearch } from '../services/publishedSearch';
import { kakaoSearch, mergePlaces } from '../services/kakaoSearch';
import { create } from 'zustand';
import { apiRequest } from '@/shared/api';
import { useMapStore } from './useMapStore';
import type { Results, Search } from '../domain/catalogSearch';

export { categories, type Category, type Search, type Results } from '../domain/catalogSearch';

type State = Results & {
  request: Search | null; selected: string | null; loading: boolean; error: string;
};

const empty: State = { items: [], hasMore: false, request: null, selected: null, loading: false, error: '' };
export const useCatalog = create<State>(() => empty);
let unavailableUntil = 0;
let controller: AbortController | undefined;

export function closeSearch() {
  controller?.abort();
  useCatalog.setState(empty);
  useMapStore.getState().setSearchQuery('');
}

export function nearby(radiusM = 3000) {
  const { map, panelOpen, sheetSnap } = useMapStore.getState();
  if (!map) return;
  const projection = map.getProjection();
  const point = projection.containerPointFromCoords(map.getCenter());
  // Match the unobstructed area used when focusing a result.
  if (window.innerWidth >= 1024 && panelOpen) point.x += 235;
  if (window.innerWidth < 1024 && sheetSnap === 'half') point.y -= window.innerHeight * 0.19;
  const center = projection.coordsFromContainerPoint(point);
  const current = useCatalog.getState().request;
  void search({
    query: '', category: current?.category ?? 'ALL', page: 1,
    nearby: { lat: +center.getLat().toFixed(5), lng: +center.getLng().toFixed(5), radiusM },
  });
}

export async function search(input: string | Search) {
  const request: Search = typeof input === 'string'
    ? { query: input.trim(), category: 'ALL', page: 1 } : input;
  const { query, category, page, nearby } = request;
  const previous = useCatalog.getState();
  if (previous.loading && typeof input === 'string' && previous.request?.query === request.query) return;
  controller?.abort();
  controller = new AbortController();
  const { signal } = controller;
  useMapStore.setState({ searchQuery: query, selectedId: null, detailId: null,
    popularPanelOpen: false, festivalPanelOpen: false, panelOpen: true, sheetSnap: 'half' });
  useCatalog.setState({ ...empty, request, loading: true });
  if (!nearby && (query.normalize('NFKC').match(/[\p{L}\p{N}]/gu)?.length ?? 0) < 2) {
    useCatalog.setState({ loading: false, error: '지역이나 장소 이름을 두 글자 이상 입력해 주세요.' });
    return;
  }
  const extra = !nearby && category === 'ALL' && page === 1 ? kakaoSearch(query) : Promise.resolve([]);
  try {
    const result = Date.now() < unavailableUntil || process.env.NEXT_PUBLIC_MAP_SEARCH_MODE === 'published'
      ? await publishedSearch(request, signal)
      : await apiRequest<Results>('/map/info/search', {
        method: 'GET', params: { query, category, page, ...nearby }, signal, retry: false,
      }).catch((error: unknown) => {
        if (signal.aborted || !error || typeof error !== 'object' || !('status' in error)) throw error;
        if (error.status === 404) unavailableUntil = Date.now() + 60_000;
        else if (!(error.status === 400 && nearby && nearby.radiusM > 1000)) throw error;
        return publishedSearch(request, signal);
      });
    if (!Array.isArray(result.items)) throw new Error('Invalid map results');
    const items = mergePlaces(await extra, result.items);
    if (!signal.aborted) useCatalog.setState({ items, hasMore: result.hasMore, loading: false });
  } catch {
    const items = await extra;
    if (signal.aborted) return;
    if (items.length) useCatalog.setState({ items, loading: false });
    else useCatalog.setState({ loading: false, error: '장소를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.' });
  }
}
