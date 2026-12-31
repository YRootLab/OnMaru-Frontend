import { apiGet } from '@/shared/api';
import { localizeKoreanAddress, localizeKoreanPlaceName } from '@/shared/utils/romanizeKorean';
import type { Village, VillageMeta } from '@/features/hanok-archive/types';
import { STAY_TYPE } from '@/features/hanok-archive/domain/village';
import { resolveRegion } from '@/features/hanok-archive/domain/region';

export interface BackendHanokItem {
  placeId: string;
  name: string;
  category: string;
  regionName: string;
  thumbnailUrl: string | null;
  summary: string;
  tags: string[];
  lat?: number | null;
  lng?: number | null;
  addr?: string;
  address?: string;
  overview?: string;
}

interface BackendHanokListResponse {
  items: BackendHanokItem[];
  nextCursor?: string | null;
  hasMore?: boolean;
}

export interface BackendHanokPage {
  items: BackendHanokItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export async function fetchBackendHanokPage(options: { cursor?: string; limit?: number; locale?: string } = {}): Promise<BackendHanokPage> {
  const res = await apiGet<BackendHanokListResponse>('/hanoks', {
    limit: options.limit ?? 50,
    ...(options.locale ? {locale:options.locale} : {}),
    ...(options.cursor ? { cursor: options.cursor } : {}),
  });
  if (!res || !Array.isArray(res.items)) throw new Error('Invalid hanok page response');
  return {
    items: res.items,
    hasMore: res.hasMore === true,
    nextCursor: res.nextCursor ?? null,
  };
}

export async function fetchBackendHanoks(locale?: string): Promise<BackendHanokItem[]> {
  // Korean needs no translation, so large pages are fast; translated pages get slower with size.
  const limit = !locale || locale === 'ko' ? 500 : 50;
  const all: BackendHanokItem[] = [];
  let cursor: string | undefined;
  do {
    const res = await fetchBackendHanokPage({ locale, limit, ...(cursor ? { cursor } : {}) });
    all.push(...res.items);
    if (!res.hasMore || !res.nextCursor) break;
    cursor = res.nextCursor;
  } while (true);
  return all;
}

export function toVillage(item: BackendHanokItem, locale?: string): Village {
  const rawAddr = item.address ?? item.addr ?? '';
  return {
    id: item.placeId,
    name: localizeKoreanPlaceName(item.name, locale),
    rawTitle: item.name,
    region: resolveRegion(item.regionName),
    addr: localizeKoreanAddress(rawAddr, locale),
    lat: item.lat ?? null,
    lng: item.lng ?? null,
    type: item.category === 'HANOK_STAY' ? STAY_TYPE : item.category,
    badges: item.tags,
    image: item.thumbnailUrl,
    hasImage: item.thumbnailUrl !== null,
    summary: item.summary,
    overview: item.overview ?? '',
  };
}

export function buildMeta(villages: Village[]): VillageMeta {
  const byType: Record<string, number> = {};
  const badgeStats: Record<string, number> = {};
  let imageCount = 0;
  villages.forEach((v) => {
    byType[v.type] = (byType[v.type] || 0) + 1;
    if (v.hasImage) imageCount += 1;
    v.badges.forEach((b) => { badgeStats[b] = (badgeStats[b] || 0) + 1; });
  });
  return {
    generatedAt: new Date().toISOString(),
    total: villages.length,
    byType,
    imageRate: villages.length > 0 ? Math.round((imageCount / villages.length) * 100) : 0,
    badgeStats,
    badgeFallbackCount: 0,
  };
}

export async function fetchBackendHanoksAsArchive(locale?: string): Promise<{ villages: Village[]; meta: VillageMeta }> {
  const items = await fetchBackendHanoks(locale);
  const villages = items.map((item) => toVillage(item, locale));
  return { villages, meta: buildMeta(villages) };
}
