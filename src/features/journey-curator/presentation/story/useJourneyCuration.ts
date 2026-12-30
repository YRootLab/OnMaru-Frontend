import { useEffect, useState } from "react";
import type { JourneyCuration, subscribeToCuration } from "../../curationSource";

export function useJourneyCuration(
  subscribe: typeof subscribeToCuration,
  explorationId?: string | null,
  runId?: string | null,
  query?: string | null,
) {
  const [curation, setCuration] = useState<JourneyCuration | null>(null);
  const [curating, setCurating] = useState(Boolean(explorationId && runId));

  useEffect(() => {
    if (!explorationId || !runId) {
      setCurating(false);
      return;
    }
    setCurating(true);
    return subscribe(explorationId, runId, query ?? null, ({ curation: next, done }) => {
      setCuration(next);
      if (done) setCurating(false);
    });
  }, [subscribe, explorationId, runId, query]);

  return { curation, curating };
}

export function useChapterReveal(lead: string | null, reduce: boolean, ready: number) {
  const [leadDone, setLeadDone] = useState(!lead || Boolean(reduce));
  const [revealed, setRevealed] = useState(0);
  const visibleCount = reduce ? ready : Math.min(ready, revealed);
  useEffect(() => {
    if (!leadDone || reduce || revealed >= ready) return;
    const timer = window.setTimeout(() => setRevealed(n => n + 1), revealed ? 420 : 0);
    return () => window.clearTimeout(timer);
  }, [leadDone, reduce, ready, revealed]);

  return { leadDone, setLeadDone, visibleCount };
}
