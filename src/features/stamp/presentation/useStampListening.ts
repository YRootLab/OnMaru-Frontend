'use client';

import { useEffect, useRef } from 'react';
import { toast } from 'sonner';
import { useAuthSessionStore } from '@/features/auth/store/useAuthSessionStore';
import { createStampListening } from '../application/stampListening';
import { getStampRewardActions, refreshStampRewardsAfterActivity } from './useStampRewards';

export function useStampListening(storyId: string | undefined, enabled: boolean) {
  const accountId = useAuthSessionStore((state) => state.user?.id);
  const tracker = useRef<ReturnType<typeof createStampListening> | null>(null);

  useEffect(() => {
    const client = enabled && storyId ? getStampRewardActions(accountId) : null;
    if (!client) return;
    const { actions, signal } = client;
    const listening = createStampListening({
      send: (body) => actions.trackListening(body),
      createId: () => crypto.randomUUID(),
      onComplete: () => { void refreshStampRewardsAfterActivity(accountId); },
      onError: (code) => {
        if (signal.aborted) return;
        if (code === 'PLAYBACK_RESTART') toast.info('활동일 적립은 처음부터 다시 들으면 시작돼요.');
        else if (code === 'NOT_FOUND') toast.info('적립하려면 해설을 다시 선택해 주세요.');
        else toast.info('해설 듣기 적립을 확인할 수 없어요.');
      },
    });
    tracker.current = listening;
    return () => {
      listening.dispose();
      tracker.current = null;
    };
  }, [accountId, enabled, storyId]);

  return tracker;
}
