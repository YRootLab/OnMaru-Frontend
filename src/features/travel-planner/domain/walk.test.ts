import { expect, it } from 'vitest';
import { walk } from './walk';

const from = { name: '경기전', placeId: 'p1', lat: 35.8153794, lng: 127.1497233 };

it('estimates a nearby walk and links to directions', () => {
  // About 730 m apart in a straight line.
  const result = walk(from, { name: '전주향교', placeId: 'p2', lat: 35.8127581, lng: 127.157134 });
  expect(result).toMatchObject({ min: 15, far: false, distance: '950m' });
  expect(result?.href).toBe(
    `https://map.kakao.com/link/by/walk/${encodeURIComponent('경기전')},35.8153794,127.1497233/${encodeURIComponent('전주향교')},35.8127581,127.157134`,
  );
});
it('marks a long walk as far and keeps a private name out of the link', () => {
  const result = walk(from, { name: '친구네 집', lat: 35.86, lng: 127.15 });
  expect(result?.far).toBe(true);
  expect(result?.distance).toMatch(/km$/);
  expect(result?.href).toContain('/link/by/traffic/');
  expect(result?.href).not.toContain(encodeURIComponent('친구네'));
});
it('needs both locations', () => {
  expect(walk(from, { name: '미정' })).toBeNull();
  expect(walk({ name: '미정', lat: 0, lng: 0 }, from)).toBeNull();
});
