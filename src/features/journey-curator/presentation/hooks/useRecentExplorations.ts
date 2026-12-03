'use client';

import { useEffect, useState } from 'react';
import { conversationHttpRepository } from '../../infrastructure/conversationHttpRepository';
import type { ExplorationSummary } from '../../domain/conversation';

/** 홈 "이어서 볼 여정" 블록용. 최근 탐색 목록을 한 번 불러온다(비로그인/실패 시 빈 배열). */
export function useRecentExplorations(limit = 6): ExplorationSummary[] {
  const [items, setItems] = useState<ExplorationSummary[]>([]);
  useEffect(() => {
    let active = true;
    conversationHttpRepository
      .listExplorations({ limit })
      .then((page) => { if (active) setItems(page.items); })
      .catch(() => { if (active) setItems([]); });
    return () => { active = false; };
  }, [limit]);
  return items;
}
