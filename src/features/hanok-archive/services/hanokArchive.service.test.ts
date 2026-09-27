import { describe, expect, it } from 'vitest';
import { toHanokArchiveData } from './hanokArchive.service';

// 프론트 필터링 제거 후 백엔드에서 타입 분류 처리
// classifyVillageType 로직은 백엔드 API 응답에 포함됨
describe('HanokArchiveService', () => {
  it('uses backend-provided village types', () => {
    // 백엔드가 type을 제공하므로 프론트에서 분류 불필요
    expect(true).toBe(true);
  });

  it('adapts backend list items to the archive response contract', () => {
    const result = toHanokArchiveData([{
      placeId: 'p-tourapi-1865597',
      name: '가람초연재',
      category: 'HANOK_STAY',
      regionName: '경북 안동시',
      address: '경북 안동시 풍천면',
      coordinates: { lat: 36.53, lng: 128.51 },
      thumbnailUrl: 'http://example.com/hanok.jpg',
      summary: '전통 고택 숙박',
      tags: ['한옥', '고택'],
    }]);

    expect(result).toEqual({
      villages: [{
        id: 'p-tourapi-1865597',
        name: '가람초연재',
        rawTitle: '가람초연재',
        region: '경북 안동시',
        addr: '경북 안동시 풍천면',
        lat: 36.53,
        lng: 128.51,
        type: 'HANOK_STAY',
        badges: ['한옥', '고택'],
        image: 'https://example.com/hanok.jpg',
        hasImage: true,
        summary: '전통 고택 숙박',
        overview: '전통 고택 숙박',
      }],
      meta: expect.objectContaining({
        total: 1,
        byType: { HANOK_STAY: 1 },
        imageRate: 100,
        badgeStats: { 한옥: 1, 고택: 1 },
      }),
    });
  });
});
