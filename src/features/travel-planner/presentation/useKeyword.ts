import { useState, useEffect } from 'react';
import { keyword, type Around } from '../keyword';

type Found = Awaited<ReturnType<typeof keyword>> & { page: number };

export function useKeyword(query: string, auto: boolean, around?: Around) {
  const [requested, request] = useState(0);
  const [attempt, retry] = useState(0);
  const [found, set] = useState<Found>();
  const [failed, fail] = useState(false);
  const page = requested || Number(auto);
  const { lat, lng, radius, group } = around ?? {};
  useEffect(() => {
    if (!page) return;
    let current = true;
    // Wait for typing to pause before an automatic search.
    const timer = setTimeout(() => {
      keyword(query, page, lat && lng && radius ? { lat, lng, radius, group } : undefined).then(
        (next) => {
          if (current)
            set((prev) => ({ ...next, page, items: page > 1 ? [...(prev?.items ?? []), ...next.items] : next.items }));
        },
        () => {
          if (current) fail(true);
        },
      );
    }, requested ? 0 : 300);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [query, page, requested, attempt, lat, lng, radius, group]);
  return {
    items: found?.items,
    more: !!found?.more,
    failed,
    loading: page > 0 && !failed && found?.page !== page,
    next: () => request(page + 1),
    retry: () => {
      fail(false);
      request(page || 1);
      retry((n) => n + 1);
    },
  };
}
