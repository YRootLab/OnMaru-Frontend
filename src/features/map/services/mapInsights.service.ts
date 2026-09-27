import { apiRequest, type ApiRequestOptions } from '@/lib/api/client';
import type { CongestionLevel, HeatSpot } from '@/features/map/types';

type RequestFn = <T>(path: string, options?: ApiRequestOptions) => Promise<T>;













export interface HeatmapSpot {
  id: string;
  placeId: string;
  name: string;
  region: { regionCode: string; name: string; level: string; parentRegionCode: string | null };
  coordinates: { lat: number; lng: number };
  visitorCount: number | null;
  congestionScore: number | null;
  congestionLevel: string | null;
  surgeMultiplier: number | null;
  coverageStatus: string;
  observedDate: string;
  metric: string;
}

export interface HeatmapResult {
  schemaVersion: string;
  coverageStatus: 'COMPLETE' | 'PARTIAL' | 'MISSING';
  metric: string;
  observedDate: string;
  generatedAt: string;
  spots: HeatmapSpot[];
}

export interface ObservationItem {
  observationId: string;
  region: { regionCode: string; name: string; level: string; parentRegionCode: string | null };
  observedDate: string;
  metric: string;
  value: number;
  unit: string;
  spatialLevel: string;
  coverageStatus: string;
}

export interface ObservationsResult {
  schemaVersion: string;
  coverageStatus: 'COMPLETE' | 'PARTIAL' | 'MISSING';
  generatedAt: string;
  items: ObservationItem[];
}

export interface MapInsightsRepository {
  getHeatmap(input: { date?: string; regionCode?: string; metric?: string }): Promise<HeatmapResult>;
  getObservations(input: { regionCode: string; metric?: string; from?: string; to?: string }): Promise<ObservationsResult>;
}

function congestionLevel(value: string | null): CongestionLevel {
  const normalized = value?.toLowerCase();
  return normalized === 'relaxed' || normalized === 'moderate'
    || normalized === 'busy' || normalized === 'surge'
    ? normalized
    : 'moderate';
}

export function toHeatSpot(spot: HeatmapSpot, generatedAt: string): HeatSpot {
  const score = spot.congestionScore ?? 0;
  return {
    id: spot.id,
    placeId: spot.placeId,
    name: spot.name,
    lat: spot.coordinates.lat,
    lng: spot.coordinates.lng,
    district: spot.region.name,
    visitorCount: spot.visitorCount ?? 0,
    congestionScore: score,
    congestionLevel: congestionLevel(spot.congestionLevel),
    surgeMultiplier: spot.surgeMultiplier ?? 1,
    intensity: Number(Math.max(0, Math.min(1, score / 100)).toFixed(3)),
    updatedAt: generatedAt,
  };
}

export function createMapInsightsRepository(request: RequestFn = apiRequest): MapInsightsRepository {
  return {
    getHeatmap(input) {
      return request<HeatmapResult>('/insights/heatmap', { method: 'GET', params: input });
    },
    getObservations(input) {
      return request<ObservationsResult>('/insights/observations', { method: 'GET', params: input });
    },
  };
}

export const defaultMapInsightsRepository = createMapInsightsRepository();
