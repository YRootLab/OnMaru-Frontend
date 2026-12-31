import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocale, useTranslations } from 'next-intl';
import type { PlaceDetailData } from '@/features/map/types';
import { loadCanonicalPlaceDetail } from '@/features/map/services/canonicalPlaceDetail.service';

export type { PlaceDetailData };

interface CacheEntry {
  data: PlaceDetailData;
  expiresAt: number;
}

const detailCache = new Map<string, CacheEntry>();
const pending = new Map<string, Promise<PlaceDetailData>>();

function canonicalDetail(id: string, locale: string) {
  const key = `${locale}:${id}`;
  const previous = pending.get(key);
  if (previous) return previous;
  const request = loadCanonicalPlaceDetail(id, AbortSignal.timeout(10000))
    .finally(() => pending.delete(key));
  pending.set(key, request);
  return request;
}

const CACHE_TTL = 10 * 60 * 1000;

type PlaceDetailSource = 'legacy' | 'canonical';

export function usePlaceDetail(
  contentId: string | null,
  contentTypeId?: string,
  source: PlaceDetailSource = 'legacy',
) {
  const locale = useLocale();
  const t = useTranslations('map.placeDetail');
  const [data, setData] = useState<PlaceDetailData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const sequence = useRef(0);
  const fetchDetail = useCallback(async (id: string, typeId?: string) => {

    const version = ++sequence.current;
    const cacheKey = `${locale}:${source}:${id}`;
    const cached = detailCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      setData(cached.data);
      setLoading(false);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);


    try {
      if (source === 'canonical') {
        const detail = await canonicalDetail(id, locale);
        if (version !== sequence.current) return;
        detailCache.set(cacheKey, {
          data: detail,
          expiresAt: Date.now() + CACHE_TTL,
        });
        setData(detail);
        return;
      }

      const query = typeId ? `?contentTypeId=${typeId}` : '';
      const res = await fetch(`/api/place/${id}${query}`, {
        signal: AbortSignal.timeout(10000),
      });

      if (version !== sequence.current) return;
      if (res.ok) {
        const json: PlaceDetailData = await res.json();
        if (version !== sequence.current) return;
        detailCache.set(cacheKey, {
          data: json,
          expiresAt: Date.now() + CACHE_TTL,
        });
        setData(json);
      } else {
        setError(t('detailLoadFailed'));
        setData(null);
      }
    } catch {
      if (version !== sequence.current) return;
      setError(t('networkError'));
      setData(null);
    } finally {
      if (version === sequence.current) setLoading(false);
    }
  }, [locale, source, t]);

  useEffect(() => {
    if (!contentId) {
      setData(null);
      setLoading(false);
      setError(null);
      return;
    }

    fetchDetail(contentId, contentTypeId);
    return () => { sequence.current++; };
  }, [contentId, contentTypeId, fetchDetail]);

  const reload = useCallback(() => {
    if (contentId) {
      detailCache.delete(`${locale}:${source}:${contentId}`);
      fetchDetail(contentId, contentTypeId);
    }
  }, [contentId, contentTypeId, fetchDetail, locale, source]);

  return { data, loading, error, reload };
}
