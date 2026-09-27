import { describe, expect, it } from 'vitest';
import { createMapInsightsRepository, toHeatSpot } from './mapInsights.service';

describe('map insights repository (FE #92)', () => {
  it('calls the backend heatmap and observations endpoints with the right params', async () => {
    const calls: Array<{ path: string; options: unknown }> = [];
    const repository = createMapInsightsRepository((async (path: string, options: unknown) => {
      calls.push({ path, options });
      if (path === '/insights/heatmap') {
        return { schemaVersion: '1.2', coverageStatus: 'MISSING', metric: 'CONGESTION_SCORE', observedDate: '2026-09-15', generatedAt: 'x', spots: [] };
      }
      return { schemaVersion: '1.2', coverageStatus: 'COMPLETE', generatedAt: 'x', items: [] };
    }) as never);

    await repository.getHeatmap({ date: '2026-09-15' });
    await repository.getObservations({ regionCode: 'kr-45-jeonju' });

    expect(calls).toEqual([
      { path: '/insights/heatmap', options: { method: 'GET', params: { date: '2026-09-15' } } },
      { path: '/insights/observations', options: { method: 'GET', params: { regionCode: 'kr-45-jeonju' } } },
    ]);
  });

  it('maps the backend heatmap contract to the map presentation contract', () => {
    expect(toHeatSpot({
      id: 'heat-jeonju',
      placeId: 'p-jeonju',
      name: '전주 한옥마을',
      region: { regionCode: 'kr-45-jeonju', name: '전주시', level: 'SIGUNGU', parentRegionCode: 'kr-45' },
      coordinates: { lat: 35.815, lng: 127.153 },
      visitorCount: 18240,
      congestionScore: 72.4,
      congestionLevel: 'BUSY',
      surgeMultiplier: 1.8,
      coverageStatus: 'COMPLETE',
      observedDate: '2026-09-27',
      metric: 'CONGESTION_SCORE',
    }, '2026-09-27T00:00:00Z')).toEqual({
      id: 'heat-jeonju',
      placeId: 'p-jeonju',
      name: '전주 한옥마을',
      lat: 35.815,
      lng: 127.153,
      district: '전주시',
      visitorCount: 18240,
      congestionScore: 72.4,
      congestionLevel: 'busy',
      surgeMultiplier: 1.8,
      intensity: 0.724,
      updatedAt: '2026-09-27T00:00:00Z',
    });
  });
});
