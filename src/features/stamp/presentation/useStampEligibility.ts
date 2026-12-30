'use client';

import { useEffect, useState } from 'react';
import { loadStampEligibility, uniquePlaceIds } from '../application/loadStampEligibility';
import type { StampEligibilityItem } from '../domain/models';
import { defaultStampRepository } from '../infrastructure/stampRepository';

export function useStampEligibilityBatch(placeIds: readonly string[]) {
  const key = JSON.stringify(uniquePlaceIds(placeIds));
  const [result, setResult] = useState<{ key: string; items: StampEligibilityItem[]; error: boolean } | null>(null);

  useEffect(() => {
    const ids: string[] = JSON.parse(key);
    if (ids.length === 0) return;
    let active = true;
    void loadStampEligibility(defaultStampRepository, ids).then(
      (items) => { if (active) setResult({ key, items, error: false }); },
      () => { if (active) setResult({ key, items: [], error: true }); },
    );
    return () => { active = false; };
  }, [key]);

  const current = result?.key === key ? result : null;
  return { items: current?.items ?? [], error: current?.error ?? false };
}

export function useStampEligibility(placeId: string | null) {
  const { items, error } = useStampEligibilityBatch(placeId ? [placeId] : []);
  return { item: items.find((item) => item.placeId === placeId) ?? null, error };
}
