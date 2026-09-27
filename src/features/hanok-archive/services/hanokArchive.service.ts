import {
  fetchBackendHanoks,
  type BackendHanokItem,
} from '@/features/hanok-archive/infrastructure/backendHanokSource';
import type { HanokArchiveData } from '@/features/hanok-archive/data/hanokArchiveFallback';
import type { Village } from '@/features/hanok-archive/types';

function secureImageUrl(url: string | null): string | null {
  return url?.startsWith('http://') ? url.replace('http://', 'https://') : url;
}

export function toHanokArchiveData(items: BackendHanokItem[]): HanokArchiveData {
  const villages: Village[] = items.map((item) => ({
    id: item.placeId,
    name: item.name,
    rawTitle: item.name,
    region: item.regionName,
    addr: item.address?.trim() || item.regionName,
    lat: item.coordinates?.lat ?? null,
    lng: item.coordinates?.lng ?? null,
    type: item.category,
    badges: item.tags,
    image: secureImageUrl(item.thumbnailUrl),
    hasImage: Boolean(item.thumbnailUrl),
    summary: item.summary,
    overview: item.summary,
  }));
  const byType: Record<string, number> = {};
  const badgeStats: Record<string, number> = {};
  let imageCount = 0;
  for (const village of villages) {
    byType[village.type] = (byType[village.type] ?? 0) + 1;
    if (village.hasImage) imageCount += 1;
    for (const badge of village.badges) {
      badgeStats[badge] = (badgeStats[badge] ?? 0) + 1;
    }
  }
  return {
    villages,
    meta: {
      generatedAt: new Date().toISOString(),
      total: villages.length,
      byType,
      imageRate: villages.length === 0 ? 0 : Math.round((imageCount / villages.length) * 100),
      badgeStats,
      badgeFallbackCount: 0,
    },
  };
}

export const HanokArchiveService = {
  fetchHanoks: fetchBackendHanoks,
  async fetchRealtimeHanoks(_signal?: AbortSignal) {
    return toHanokArchiveData(await fetchBackendHanoks());
  },
};
