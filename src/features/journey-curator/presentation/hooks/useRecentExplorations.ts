'use client';

import { useEffect, useState } from 'react';
import { hasAuthenticatedUser } from '@/features/auth/privateState';
import { conversationHttpRepository } from '../../infrastructure/conversationHttpRepository';
import type { ExplorationSummary } from '../../domain/conversation';

/**
 * 홈 "이어서 볼 여정" 블록용. 최근 탐색 목록을 한 번 불러온다.
 * 비인증 사용자에게는 조회하지 않고 빈 배열로 둬, 이전 세션의 목록이 남지 않게 한다.
 */
export function useRecentExplorations(limit = 6): ExplorationSummary[] {
  const [items, setItems] = useState<ExplorationSummary[]>([]);
  useEffect(() => {
    if (!hasAuthenticatedUser()) {
      setItems([]);
      return;
    }
    let active = true;
    conversationHttpRepository
      .listExplorations({ limit })
      .then((page) => { if (active) setItems(page.items); })
      .catch(() => { if (active) setItems([]); });
    return () => { active = false; };
  }, [limit]);
  return items;
}
