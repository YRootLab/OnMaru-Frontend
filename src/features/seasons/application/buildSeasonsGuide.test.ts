import { expect, it } from 'vitest';
import { buildSeasonsGuide } from './buildSeasonsGuide';

it('언제 열어도 봄, 여름, 가을, 겨울 순서다', () => {
  const scenes = buildSeasonsGuide({ villages: [], snapshotAt: '2026-01-01' });
  expect(scenes.map((scene) => scene.name)).toEqual(['봄', '여름', '가을', '겨울']);
});
