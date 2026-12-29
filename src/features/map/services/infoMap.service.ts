import { apiRequest } from '@/lib/api/client';
import { normalizeInfoCategory } from '@/features/map/domain/infoCategory';
import type {
  InfoPlacePage,
  ViewportItem,
  MapViewportResponse,
  ViewportItemBounds,
  ViewportRequestParams,
} from '@/features/map/types';

export interface ListInfoPlacesInput {
  category: string;
  regionCode?: string | null;
  cursor?: string | null;
  limit?: number;
  bbox?: string;
  sort?: 'REGION_NAME' | 'NAME' | 'DISTANCE';
  lat?: number | null;
  lng?: number | null;
  signal?: AbortSignal;
  timeoutMs?: number;
}

function isViewportBounds(value: unknown): value is ViewportItemBounds {
  if (!value || typeof value !== 'object') return false;
  const bounds = value as Partial<ViewportItemBounds>;
  return [bounds.west, bounds.south, bounds.east, bounds.north]
    .every((coordinate) => typeof coordinate === 'number' && Number.isFinite(coordinate));
}

function parseMapViewportResponse(value: unknown): MapViewportResponse {
  if (!value || typeof value !== 'object') throw new Error('Invalid map viewport response');
  const response = value as Partial<MapViewportResponse>;
  if (
    !['REGION', 'DISTRICT', 'CLUSTER', 'PLACE'].includes(response.renderMode ?? '')
    || !isViewportBounds(response.servedBbox)
    || !Array.isArray(response.items)
    || (response.snapshotId !== null && typeof response.snapshotId !== 'string')
  ) {
    throw new Error('Invalid map viewport response');
  }
  return {
    ...response,
    items: response.items.map((rawItem) => {
      const item = rawItem as ViewportItem & { id?: string; displayCategory?: string; name?: string | null };
      return {
        ...item,
        name: item.name?.trim() || (item.type === 'CLUSTER' ? '주변 장소' : '장소'),
        clusterId: item.clusterId ?? (item.type === 'CLUSTER' ? item.id : undefined),
        category: item.category ?? item.displayCategory,
      };
    }),
  } as MapViewportResponse;
}

// ── API calls ─────────────────────────────────────────────────────────────────

export async function listInfoPlaces(input: ListInfoPlacesInput): Promise<InfoPlacePage> {
  const params: Record<string, string> = {
    category: normalizeInfoCategory(input.category).toUpperCase(),
    limit: String(input.limit ?? 20),
  };
  if (input.bbox) params.bbox = input.bbox;
  if (input.regionCode) params.regionCode = input.regionCode;
  if (input.cursor) params.cursor = input.cursor;
  if (input.sort === 'DISTANCE' && input.lat != null && input.lng != null) {
    params.sort = 'DISTANCE';
    params.lat = String(input.lat);
    params.lng = String(input.lng);
  }

  const page = await apiRequest<InfoPlacePage>('/map/info/places', {
    method: 'GET',
    params,
    signal: input.signal,
    timeoutMs: input.timeoutMs ?? 4000,
    retry: false,
  });
  return {
    ...page,
    items: page.items.map((item) => ({
      ...item,
      category: item.displayCategory ?? item.category,
    })),
  };
}

// Marker density is independent of the cursor page size.
export function viewportLimit(level: number, width: number, height: number) {
  const mobile = width < 1024;
  const area = Math.max(1, width - (mobile ? 0 : 450)) * height;
  if (level > 3) return Math.min(60, Math.max(24, Math.round(area / 16000)));
  const pixelsPerPin = level === 3 ? 9000 : level === 2 ? 7000 : 5000;
  return Math.min(mobile ? 80 : 120, Math.max(32, Math.round(area / pixelsPerPin)));
}

export async function loadMapViewport(
  params: ViewportRequestParams & { signal?: AbortSignal },
): Promise<MapViewportResponse> {
  const { signal, bbox, zoomLevel, category, regionCode } = params;
  const queryParams: Record<string, string> = {
    bbox,
    zoomLevel: String(zoomLevel),
    category: normalizeInfoCategory(category).toUpperCase(),
    limit: String(viewportLimit(zoomLevel,
      typeof window === 'undefined' ? 1440 : window.innerWidth,
      typeof window === 'undefined' ? 900 : window.innerHeight)),
  };
  if (regionCode) queryParams.regionCode = regionCode;

  const response = await apiRequest<unknown>('/map/info/viewport', {
    method: 'GET',
    params: queryParams,
    signal,
    timeoutMs: 4000,
    retry: false,
  });
  return parseMapViewportResponse(response);
}
