import { apiRequest } from '@/lib/api/client';
import type { Search, Results, Category } from '../hooks/useCatalogSearch';
import { distanceInMeters } from '../utils/geo';
import { listInfoPlaces } from './infoMap.service';

const filters = { HANOK: 'HANOK', CAFE: 'HANOK_CAFE', STAY: 'HANOK_STAY', FOOD: 'TRADITIONAL_FOOD' };
type Course = {
  placeId: string; name: string; address: string; category: string;
  coordinates: { lat: number; lng: number } | null;
};

function group(code: string): Category {
  if (code.includes('CAFE') || code === 'TEA_HOUSE') return 'CAFE';
  if (code.includes('STAY')) return 'STAY';
  if (code.includes('FOOD') || code.includes('RESTAURANT')) return 'FOOD';
  return 'HANOK';
}

// Compatibility for published catalogs predating the unified search endpoint.
export async function publishedSearch(request: Search, signal: AbortSignal): Promise<Results> {
  const { nearby, query, category, page } = request;
  const end = page * 10;
  const items = new Map<string, Results['items'][number]>();
  if (!nearby) {
    const response = await apiRequest<{items: Course[]}>('/home/curated-courses', {
      params: { keyword: query, ...(category === 'ALL' ? {} : { category: filters[category] }), limit: end + 1 },
      signal, retry: false,
    });
    for (const row of response.items) {
      if (!row.coordinates || !Number.isFinite(row.coordinates.lat) || !Number.isFinite(row.coordinates.lng)) continue;
      items.set(row.placeId, { ...row.coordinates, placeId: row.placeId, name: row.name,
        category: group(row.category), address: row.address, distanceM: null });
    }
  } else {
    const { lat, lng, radiusM } = nearby;
    const dy = radiusM / 110000;
    const dx = dy / Math.cos(lat * Math.PI / 180);
    const bbox = [lng-dx, lat-dy, lng+dx, lat+dy].join(',');
    // The legacy API rejects ALL. Merge independently distance-sorted categories.
    const groups = category === 'ALL' ? Object.keys(filters) : [category];
    const pages = await Promise.all(groups.map(key => listInfoPlaces({
      category: key.toLowerCase(), sort: 'DISTANCE', lat, lng, bbox, signal, limit: end + 1,
    })));
    for (const row of pages.flatMap(p => p.items)) {
      const distance = distanceInMeters(nearby, row.coordinates);
      if (!Number.isFinite(distance) || distance > radiusM) continue;
      items.set(row.placeId, { ...row.coordinates, placeId: row.placeId, name: row.name,
        category: group(row.category), address: row.summary, distanceM: Math.round(distance) });
    }
  }
  const sorted = [...items.values()];
  if (nearby) sorted.sort((a,b) => a.distanceM! - b.distanceM! || a.placeId.localeCompare(b.placeId));
  return { items: sorted.slice(end - 10, end), hasMore: page < 3 && sorted.length > end };
}
