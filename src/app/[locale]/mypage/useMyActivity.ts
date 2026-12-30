import { useEffect, useState } from 'react';
import type { Warmth } from '@/features/map/types';

interface ActivitySources<Thread, Review> {
  loadSavedJourneys: () => void;
  loadSavedExplorations: () => void;
  hydrateSounds: () => void;
  loadWarmth: () => Warmth[];
  loadThreads: () => Promise<Thread[]>;
  loadReviews: () => Promise<Review[]>;
}

export function useMyActivity<Thread, Review>(
  userId: string | undefined,
  { loadSavedJourneys, loadSavedExplorations, hydrateSounds, loadWarmth, loadThreads, loadReviews }: ActivitySources<Thread, Review>,
) {
  const [myWarmths, setMyWarmths] = useState<Warmth[]>([]);
  const [journeyThreads, setJourneyThreads] = useState<Thread[]>([]);
  const [myVisitReviews, setMyVisitReviews] = useState<Review[]>([]);

  useEffect(() => {
    loadSavedJourneys();
  }, [loadSavedJourneys]);

  useEffect(() => {
    loadSavedExplorations();
  }, [loadSavedExplorations]);

  useEffect(() => {
    if (userId) void hydrateSounds();
  }, [hydrateSounds, userId]);

  useEffect(() => {
    setMyWarmths(loadWarmth());
  }, [loadWarmth]);

  useEffect(() => {
    const loadServerData = async () => {
      try {
        const [threads, reviews] = await Promise.all([loadThreads(), loadReviews()]);
        setJourneyThreads(threads ?? []);
        setMyVisitReviews(reviews ?? []);
      } catch (err) {
        console.warn('[MyPage] 서버 데이터 로드 실패:', err);
      }
    };
    loadServerData();
  }, [loadThreads, loadReviews]);

  return { journeyThreads, myVisitReviews, myWarmths };
}
