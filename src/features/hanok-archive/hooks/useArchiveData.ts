import { buildMeta, fetchBackendHanokPage, toVillage } from '../infrastructure/backendHanokSource';
import { useLocale } from 'next-intl';
import { useEffect, useState } from 'react';
import type { Village, VillageMeta } from '@/features/hanok-archive/types';
import { decodeHanokArchivePayload } from '@/features/hanok-archive/data/hanokArchiveFallback';
import { swrFetch, tabCache } from '@/lib/cache/tabMemoryCache';
import { CK, TTL_MS } from '@/lib/cache/cacheKeys';
import { reconcileArchiveCollection } from '@/features/hanok-archive/domain/reconcileArchiveCollection';

type ArchiveData = { villages: Village[]; meta: VillageMeta };

async function fetchArchive(locale: string): Promise<ArchiveData> {
  const response = await fetch(`/api/tourapi?locale=${locale}`, {
    cache: 'no-store',
    headers: { 'Accept-Language': locale },
  });
  if (!response.ok) throw new Error(`한옥 아카이브 API 오류: ${response.status}`);
  const payload = decodeHanokArchivePayload(await response.json());
  if (!payload) throw new Error('한옥 아카이브 payload 파싱 실패');
  return payload;
}

export function useArchiveData(villages: Village[], meta: VillageMeta) {
  const locale = useLocale();
  const cacheKey = CK.hanokArchive() + ':' + locale;
  const initialCached = tabCache.get<ArchiveData>(cacheKey);
  const [pending, setPending] = useState(() => {
    if (initialCached) return false;
    return locale !== 'ko' || villages.length === 0;
  });
  const [failed, setFailed] = useState(false);
  const [archiveData, setArchiveData] = useState<ArchiveData>(() => {
    if (initialCached) return initialCached.value;
    return { villages: locale !== 'ko' ? [] : villages, meta };
  });

  useEffect(() => {
    let active = true;
    const cached = tabCache.get<ArchiveData>(cacheKey);
    if (cached) {
      setArchiveData(cached.value);
      setPending(false);
      setFailed(false);
    } else if (locale !== 'ko') {
      setPending(true);
      setFailed(false);
    }

    async function load() {
      if (locale === 'ko') return fetchArchive(locale);
      const pages = new Map<string,Village>();
      let cursor: string | undefined;
      const seen = new Set<string>();
      do {
        const page = await fetchBackendHanokPage({locale, cursor, limit: cursor ? 250 : 50});
        for (const item of page.items) pages.set(item.placeId, toVillage(item, locale));
        const items = Array.from(pages.values());
        if (active && !cursor && !cached) {
          setArchiveData({villages:items,meta:buildMeta(items)});
          setPending(page.hasMore);
        }
        if (!page.hasMore) return {villages:items,meta:buildMeta(items)};
        if (!page.nextCursor || seen.has(page.nextCursor)) throw new Error('Invalid archive cursor');
        cursor = page.nextCursor;
        seen.add(cursor);
      } while (cursor);
      throw new Error('Incomplete archive');
    }

    swrFetch(cacheKey, load, TTL_MS.HANOK_ARCHIVE, {
      validate: (v) => Array.isArray(v.villages) && v.villages.length > 0,
      onRevalidate: (fresh) => {
        if (active) setArchiveData((current) => locale !== 'ko' ? fresh : reconcileArchiveCollection(current, fresh));
      },
    })
      .then((result) => {
        if (active) setArchiveData((current) => locale !== 'ko' ? result.value : reconcileArchiveCollection(current, result.value));
      })
      .catch(() => {
        if (active) setFailed(true);
      }).finally(() => { if (active) setPending(false); });

    return () => {
      active = false;
    };
  }, [cacheKey, locale]);

  return {...archiveData, pending, failed};
}
