import {
  fetchBackendHanoks,
  type BackendHanokItem,
} from '@/features/hanok-archive/infrastructure/backendHanokSource';
import type {
  HanokArchiveData,
} from '@/features/hanok-archive/data/hanokArchiveFallback';
import type { Village } from '@/features/hanok-archive/types';

function toVillage(item: BackendHanokItem): Village {
  return {
    id: item.placeId,
    name: item.name,
    rawTitle: item.name,
    region: item.regionName,
    addr: item.regionName,
    lat: null,
    lng: null,
    type: item.category,
    badges: item.tags,
    image: item.thumbnailUrl,
    hasImage: Boolean(item.thumbnailUrl),
    summary: item.summary,
    overview: item.summary,
  };
}

function toArchiveData(items: BackendHanokItem[]): HanokArchiveData {
  const villages = items.map(toVillage);
  const byType: Record<string, number> = {};
  const badgeStats: Record<string, number> = {};
  let imageCount = 0;

  villages.forEach((village) => {
    byType[village.type] = (byType[village.type] ?? 0) + 1;
    if (village.hasImage) imageCount += 1;
    village.badges.forEach((badge) => {
      badgeStats[badge] = (badgeStats[badge] ?? 0) + 1;
    });
  });

  return {
    villages,
    meta: {
      generatedAt: new Date().toISOString(),
      total: villages.length,
      byType,
      imageRate: villages.length > 0 ? Math.round((imageCount / villages.length) * 100) : 0,
      badgeStats,
      badgeFallbackCount: 0,
      sourceTotals: { backend: villages.length },
    },
  };
}

export const HanokArchiveService = {
  fetchHanoks: fetchBackendHanoks,
  fetchRealtimeHanoks: async (_signal?: AbortSignal) => toArchiveData(await fetchBackendHanoks()),
};
