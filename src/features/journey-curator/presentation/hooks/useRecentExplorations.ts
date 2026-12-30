'use client';

import { useEffect, useState } from 'react';
import { useAuthSessionStore } from '@/features/auth/public/session';
import { conversationRepository } from '../../journeyDependencies';
import type { ConversationRepository } from '../../application/conversationRepository';
import type { ExplorationSummary } from '../../domain/conversation';

/**
 * 홈 "이어서 볼 여정" 블록용. 최근 탐색 목록을 한 번 불러온다.
 * 비인증 사용자에게는 조회하지 않고 빈 배열로 둬, 이전 세션의 목록이 남지 않게 한다.
 */
export function useRecentExplorations(
  limit = 6,
  repository: Pick<ConversationRepository, 'listExplorations'> = conversationRepository,
): ExplorationSummary[] {
  const userId = useAuthSessionStore(state => state.user?.id);
  const [result, setResult] = useState<{ userId: string; items: ExplorationSummary[] } | null>(null);
  useEffect(() => {
    if (!userId) {
      setResult(null);
      return;
    }
    let active = true;
    repository
      .listExplorations({ limit })
      .then((page) => { if (active) setResult({ userId, items: page.items }); })
      .catch(() => { if (active) setResult(null); });
    return () => { active = false; };
  }, [limit, userId, repository]);
  return result && result.userId === userId ? result.items : [];
}
