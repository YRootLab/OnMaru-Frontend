'use client';

import { useEffect } from 'react';
import { useAuthSessionStore } from '@/features/auth/public/session';
import { appVisitsEnabled, recordAppVisit } from '../visitAccount';
import { createDailyVisitReporter, nextKoreanMidnight } from '../application/dailyVisit';
import { refreshStampRewardsAfterActivity } from './useStampRewards';

export function StampVisitTracker() {
  const accountId = useAuthSessionStore(state => state.user?.id);
  useEffect(() => {
    if (!accountId || !appVisitsEnabled) return;
    const controller = new AbortController();
    const report = createDailyVisitReporter(async () => {
      await recordAppVisit(controller.signal);
      if (!controller.signal.aborted) void refreshStampRewardsAfterActivity(accountId);
    });
    const onVisit = () => {
      if (document.visibilityState === 'visible' && !controller.signal.aborted) {
        // Retry on the next visit/focus after transient failures.
        void report().catch(() => {});
      }
    };
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => { onVisit(); schedule(); }, nextKoreanMidnight(new Date()) + 100);
    };
    onVisit();
    schedule();
    window.addEventListener('focus', onVisit);
    document.addEventListener('visibilitychange', onVisit);
    window.addEventListener('online', onVisit);
    return () => {
      controller.abort();
      clearTimeout(timer);
      window.removeEventListener('focus', onVisit);
      document.removeEventListener('visibilitychange', onVisit);
      window.removeEventListener('online', onVisit);
    };
  }, [accountId]);
  return null;
}
