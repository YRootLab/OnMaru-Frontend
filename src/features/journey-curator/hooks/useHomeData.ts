'use client';

import { useCallback, useEffect, useState } from 'react';
import { isOnmaruApiError } from '@/shared/api/errors';
import { swrFetch, tabCache } from '@/lib/cache/tabMemoryCache';
import { CK, TTL_MS } from '@/lib/cache/cacheKeys';
import {
  homeRepository,
  type CourseCategory,
  type CuratedCourse,
  type HomeReview,
  type PopularRegion,
  type TrendingSound,
  type PopularSound,
} from '../api/homeApi';
import { loadHanokSounds } from '../services/hanokSounds';
import { PlaceService } from '@/features/map/services/place.service';
import type { Item } from '@/features/map/types';

type LoadState<T> = {
  data: T[];
  loading: boolean;
  revalidating: boolean;
  failed: boolean;
  unavailable: boolean;
};

function useHomeList<T>(
  key: string,
  fetcher: () => Promise<{ items: T[] }>,
  ttlMs: number,
): LoadState<T> & { retry: () => void } {
  const [requestNumber, setRequestNumber] = useState(0);
  const [state, setState] = useState<LoadState<T>>({
    data: [],
    loading: true,
    revalidating: false,
    failed: false,
    unavailable: false,
  });

  useEffect(() => {
    let cancelled = false;
    setState((s) => ({ ...s, loading: true, failed: false, unavailable: false }));

    swrFetch(key, fetcher, ttlMs, {
      onRevalidate: (fresh) => {
        if (!cancelled) {
          if (!Array.isArray((fresh as { items: T[] }).items)) return;
          setState({ data: (fresh as { items: T[] }).items, loading: false, revalidating: false, failed: false, unavailable: false });
        }
      },
      onRevalidateError: () => {
        if (!cancelled) setState((s) => ({ ...s, revalidating: false }));
      },
    })
      .then((result) => {
        if (cancelled) return;
        const page = result.value;
        if (!Array.isArray(page.items)) throw new Error('홈 목록 응답에 items 배열이 없습니다.');
        setState({ data: page.items, loading: false, revalidating: result.wasStale, failed: false, unavailable: false });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setState({ data: [], loading: false, revalidating: false, failed: true, unavailable: isOnmaruApiError(error) && error.status === 503 });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [key, ttlMs, requestNumber]);

  return {
    ...state,
    retry: useCallback(() => {
      tabCache.delete(key);
      setState((current) => ({ ...current, loading: true, revalidating: false, failed: false, unavailable: false }));
      setRequestNumber((current) => current + 1);
    }, [key]),
  };
}

export function useCourseCategories() {
  return useHomeList<CourseCategory>(
    CK.homeCourseCategories(),
    () => homeRepository.listCourseCategories(),
    TTL_MS.HOME_CURATED,
  );
}

export function useCuratedCourses(category?: string) {
  const key = CK.homeCuratedCourses(category);
  const fetcher = useCallback(() => homeRepository.listCuratedCourses(category), [category]);
  return useHomeList<CuratedCourse>(key, fetcher, TTL_MS.HOME_CURATED);
}

export function useTrendingSounds() {
  return useHomeList<TrendingSound>(
    CK.homeTrendingSounds(),
    () => homeRepository.listTrendingSounds(),
    TTL_MS.HOME_POPULAR,
  );
}

export function usePopularSounds() {
  return useHomeList<PopularSound>(
    CK.homePopularSounds() + ':hanok',
    () => loadHanokSounds(),
    TTL_MS.HOME_POPULAR,
  );
}

export function usePopularRegions() {
  const [totalReviewCount, setTotalReviewCount] = useState<number>(0);
  const key = CK.homePopularRegions();
  const fetcher = useCallback(async () => {
    const res = await homeRepository.listPopularRegions();
    const regionSum = res.items.reduce((s, r) => s + r.reviewCount, 0);
    setTotalReviewCount(regionSum + (res.unassignedCount ?? 0));
    return res;
  }, []);
  const result = useHomeList<PopularRegion>(key, fetcher, TTL_MS.HOME_POPULAR);
  return { ...result, totalReviewCount };
}

export function useLatestReviews() {
  return useHomeList<HomeReview>(
    CK.homeLatestReviews() + ':letters:30',
    () => homeRepository.listLatestReviews(30),
    TTL_MS.HOME_POPULAR,
  );
}

export function useFestivals() {
  const fetcher = useCallback(async () => {
    const items = await PlaceService.getNearbyPlaces({
      lat: 36.5, lng: 127.5, radius: 300_000, category: 'festival',
    });
    return { items };
  }, []);
  return useHomeList<Item>(CK.homeFestivals(), fetcher, TTL_MS.HOME_CURATED);
}
