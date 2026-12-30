import { useEffect, useState } from 'react';
import { apiRequest } from '@/shared/api';
import type { GeoPoint } from '../types/exploration.types';

export const nearbyLabels = { FOOD: '음식점', CAFE: '카페', STAY: '숙소' } as const;
export type NearbyCategory = keyof typeof nearbyLabels;
type Item = { placeId: string; category: string; name: string; address: string; distanceM: number | null; provider: string };
type Result = { items: Item[]; radiusM: number };

export async function loadNearby(point: GeoPoint, id: string, category: NearbyCategory, signal: AbortSignal): Promise<Result> {
  for (const radiusM of [500, 1000]) {
    const result = await apiRequest<{ items: Item[] }>('/map/info/search', {
      method: 'GET', signal, retry: false,
      params: { lat: point.latitude, lng: point.longitude, radiusM, category, page: 1 },
    });
    const seen = new Set([id]);
    const items = result.items.filter(item => {
      if (!item.placeId || seen.has(item.placeId) || item.category !== category || !item.name ||
          typeof item.distanceM !== 'number' || !Number.isFinite(item.distanceM) ||
          item.distanceM < 0 || item.distanceM > radiusM) return false;
      seen.add(item.placeId);
      return true;
    });
    if (items.length || signal.aborted) return { items: items.slice(0, 3), radiusM };
  }
  return { items: [], radiusM: 1000 };
}

export function useNearbyPlaces(point: GeoPoint, id: string) {
  const [category, setCategory] = useState<NearbyCategory | null>(null);
  const [result, setResult] = useState<Result | 'error' | null>(null);
  const { latitude, longitude, accuracy } = point;
  useEffect(() => {
    if (!category) return;
    const controller = new AbortController();
    const { signal } = controller;
    loadNearby({ latitude, longitude, accuracy }, id, category, signal).then(
      value => { if (!signal.aborted) setResult(value); },
      () => { if (!signal.aborted) setResult('error'); },
    );
    return () => controller.abort();
  }, [category, id, latitude, longitude, accuracy]);
  function select(next: NearbyCategory) {
    setResult(null);
    setCategory(next === category ? null : next);
  }
  return { category, result, select };
}
