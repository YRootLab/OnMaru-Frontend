import { describe, expect, it } from 'vitest';
import { buildSeasonsGuide, seasonForMonth } from './buildSeasonsGuide';
import type { Village } from '@/features/hanok-archive/types';

const place = (id: string): Village => ({
  id, name: `한옥 ${id}`, region: '경북', addr: '경북의 한옥', lat: 36, lng: 128,
  type: '문화유산', badges: [], image: `https://example.com/${id}.jpg`, hasImage: true,
  summary: '한옥 소개', overview: '한옥 이야기',
});

describe('season guide', () => {
  it('maps Korean months to four seasons', () => {
    expect([1, 2, 3, 5, 6, 8, 9, 11, 12].map(seasonForMonth)).toEqual([
      'winter', 'winter', 'spring', 'spring', 'summer', 'summer', 'autumn', 'autumn', 'winter',
    ]);
  });

  it('starts with the current season, preserves all four chapters, and uses live place details only for matching IDs', () => {
    const ids = ['129518', '128953', '125925', '2000648', '126417', '1877312', '128644', '231931'];
    const guide = buildSeasonsGuide({
      month: 10,
      villages: ids.map(place),
      liveDetails: new Map([
        ['126417', { placeId: '126417', name: '확인된 이름', description: '최근 설명', address: '최근 주소', images: [{ url: 'https://example.com/live.jpg', alt: '' }], coordinates: { lat: 35, lng: 127 } }],
        ['1877312', { placeId: 'wrong-id', name: '잘못된 이름' }],
      ]),
      snapshotAt: '2026-09-10T00:00:00.000Z',
    });

    expect(guide.map((scene) => scene.id)).toEqual(['autumn', 'winter', 'spring', 'summer']);
    expect(guide[0].places[0]).toMatchObject({ id: '1877312', name: '한옥 1877312', source: 'snapshot' });
    expect(guide[0].places[1]).toMatchObject({ id: '126417', name: '확인된 이름', source: 'live', image: 'https://example.com/live.jpg' });
    expect(guide.every((scene) => scene.places.length === 2)).toBe(true);
  });

  it('adds eight distinct, geolocated snapshot hanoks near each lead place without claiming seasonal evidence', () => {
    const ids = ['129518', '128953', '125925', '2000648', '126417', '1877312', '128644', '231931'];
    const nearby = Array.from({ length: 12 }, (_, index) => ({
      ...place(`near-${index}`), lat: 36 + index * .01, lng: 128 + index * .01,
    }));
    const guide = buildSeasonsGuide({ month: 10, villages: [...ids.map(place), ...nearby], liveDetails: new Map(), snapshotAt: '2026-09-10' });
    for (const scene of guide) {
      expect(scene.places).toHaveLength(2);
      expect(scene.nearbyPlaces).toHaveLength(8);
      expect(new Set([...scene.places, ...scene.nearbyPlaces].map((item) => item.id)).size).toBe(10);
      expect(scene.nearbyPlaces.every((item) => item.lat !== null && item.lng !== null && item.source === 'snapshot')).toBe(true);
    }
  });

  it('prefers current nearby hanok records and fills only the remaining slots from the snapshot', () => {
    const ids = ['129518', '128953', '125925', '2000648', '126417', '1877312', '128644', '231931'];
    const guide = buildSeasonsGuide({
      month: 10, villages: [...ids.map(place), ...Array.from({ length: 10 }, (_, i) => place(`near-${i}`))],
      liveDetails: new Map(), snapshotAt: '2026-09-10',
      liveNearbyByLead: new Map([['1877312', [{ placeId: 'p-tourapi-999', name: '새로 확인된 고택', category: 'GOTAEK', address: '경북 안동시 새길 1', coordinates: { lat: 36.1, lng: 128.1 }, images: [{ url: 'https://example.com/new.jpg', alt: '' }] }]]]),
    });
    expect(guide[0].nearbyPlaces).toHaveLength(8);
    expect(guide[0].nearbyPlaces[0]).toMatchObject({ id: 'p-tourapi-999', name: '새로 확인된 고택', source: 'live', description: '고택으로 분류된 장소입니다.' });
    expect(guide[0].nearbyPlaces.slice(1).every((item) => item.source === 'snapshot')).toBe(true);
  });
});
