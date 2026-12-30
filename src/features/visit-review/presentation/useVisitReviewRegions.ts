'use client';

import { useEffect, useState } from 'react';
import { visitReviews } from '../composition';
import type { VisitReviewRegionItem } from '../domain/review';

export function useVisitReviewRegions() {
  const [data, setData] = useState<VisitReviewRegionItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    visitReviews.listRegions()
      .then((regions) => {
        if (!cancelled) setData(regions);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return data;
}
