import { describe, expect, it, vi, beforeEach } from 'vitest';

const apiGetMock = vi.fn();
vi.mock('@/lib/api/client', () => ({ apiGet: (...args: unknown[]) => apiGetMock(...args) }));

describe('HanokArchiveService', () => {
  beforeEach(() => {
    apiGetMock.mockReset();
  });

  it('fetches hanoks from backend API only', async () => {
    apiGetMock.mockResolvedValue({
      items: [
        {
          placeId: 'p-1',
          name: '전주 한옥마을',
          category: 'HANOK',
          regionName: '전북 전주시',
          thumbnailUrl: null,
          summary: '설명',
          tags: ['한옥'],
        },
      ],
    });

    const { HanokArchiveService } = await import('./hanokArchive.service');
    const result = await HanokArchiveService.fetchHanoks();

    expect(apiGetMock).toHaveBeenCalledWith('/hanoks', { limit: 50 });
    expect(result).toHaveLength(1);
  });

  it('adapts backend hanoks to the archive envelope consumed by the page', async () => {
    apiGetMock.mockResolvedValue({
      items: [
        {
          placeId: 'p-1',
          name: '전주 한옥마을',
          category: 'HANOK',
          regionName: '전북 전주시',
          thumbnailUrl: 'https://example.com/hanok.jpg',
          summary: '설명',
          tags: ['한옥', '산책'],
        },
      ],
    });

    const { HanokArchiveService } = await import('./hanokArchive.service');
    const result = await HanokArchiveService.fetchRealtimeHanoks();

    expect(result).toMatchObject({
      villages: [
        {
          id: 'p-1',
          name: '전주 한옥마을',
          region: '전북 전주시',
          addr: '전북 전주시',
          type: 'HANOK',
          badges: ['한옥', '산책'],
          image: 'https://example.com/hanok.jpg',
          hasImage: true,
          summary: '설명',
          overview: '설명',
        },
      ],
      meta: {
        total: 1,
        byType: { HANOK: 1 },
        imageRate: 100,
        badgeStats: { 한옥: 1, 산책: 1 },
        badgeFallbackCount: 0,
      },
    });
  });
});
