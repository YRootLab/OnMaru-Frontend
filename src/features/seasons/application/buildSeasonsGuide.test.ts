import { describe, expect, it } from 'vitest';
import { getHanokYearSnapshot } from '@/features/hanok-year';
import { containsHangul } from '@/shared/utils/romanizeKorean';
import { buildSeasonsGuide } from './buildSeasonsGuide';

describe('buildSeasonsGuide', () => {
  it('언제 열어도 봄, 여름, 가을, 겨울 순서다', () => {
    const scenes = buildSeasonsGuide({ villages: [], snapshotAt: '2026-01-01' });
    expect(scenes.map((scene) => scene.name)).toEqual(['봄', '여름', '가을', '겨울']);
  });

  it.each(['en', 'ja', 'zh'] as const)(
    'localizes all season places and nearby places for %s without hiding places or leaking Hangul',
    (locale) => {
      const snapshot = getHanokYearSnapshot();
      const koScenes = buildSeasonsGuide({
        villages: snapshot.villages,
        snapshotAt: snapshot.meta.generatedAt,
        locale: 'ko',
      });
      const localizedScenes = buildSeasonsGuide({
        villages: snapshot.villages,
        snapshotAt: snapshot.meta.generatedAt,
        locale,
      });

      expect(localizedScenes).toHaveLength(4);

      for (let i = 0; i < localizedScenes.length; i += 1) {
        const koScene = koScenes[i];
        const scene = localizedScenes[i];
        expect(scene.places.map((p) => p.id)).toEqual(koScene.places.map((p) => p.id));
        expect(scene.nearbyPlaces.map((p) => p.id)).toEqual(koScene.nearbyPlaces.map((p) => p.id));
        expect(scene.places.length).toBeGreaterThan(0);
        expect(scene.nearbyPlaces.length).toBeGreaterThan(0);

        for (const place of [...scene.places, ...scene.nearbyPlaces]) {
          expect(containsHangul(place.name), `${locale} place.name: ${place.name}`).toBe(false);
          expect(containsHangul(place.region), `${locale} place.region: ${place.region}`).toBe(false);
          expect(containsHangul(place.address), `${locale} place.address: ${place.address}`).toBe(false);
          expect(containsHangul(place.description), `${locale} place.description: ${place.description}`).toBe(false);
        }
      }
    },
  );
});
