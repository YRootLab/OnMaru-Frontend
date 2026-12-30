import { useEffect, useState, useRef } from "react";
import type { JourneyCuration, subscribeToCuration } from "../../curationSource";

export function useJourneyCuration(
  subscribe: typeof subscribeToCuration,
  explorationId?: string | null,
  runId?: string | null,
  query?: string | null,
  locale = "ko",
) {
  const [curation, setCuration] = useState<JourneyCuration | null>(null);
  const [curating, setCurating] = useState(Boolean(explorationId && runId));

  const [repairing, setRepairing] = useState(false);
  const [canRetry, setCanRetry] = useState(false);
  const retryAction = useRef<(() => void) | null>(null);

  useEffect(() => {
    setCuration(null);
    setRepairing(false);
    setCanRetry(false);
    if (!explorationId || !runId) {
      setCurating(false);
      return;
    }
    let active = true;
    let timer: ReturnType<typeof setTimeout>;
    let stop: (() => void) | undefined;
    function load(repair: boolean) {
      retryAction.current = null;
      stop?.();
      setCanRetry(false);
      setRepairing(repair);
      setCurating(!repair);
      stop = subscribe(explorationId!, runId!, query ?? null, ({ curation: next, done }) => {
        if (!active) return;
        setCuration(previous => repair && previous ? mergeCuration(previous, next) : next);
        if (!done) return;
        setCurating(false);
        setRepairing(false);
        if (next.status === "COMPLETE" || next.retryableRanks?.length === 0) return;
        timer = setTimeout(() => {
          retryAction.current = () => load(true);
          setCanRetry(true);
        }, 5100);
      });
    }
    load(false);
    return () => {
      active = false;
      clearTimeout(timer);
      retryAction.current = null;
      stop?.();
    };
  }, [subscribe, explorationId, runId, query, locale]);

  return { curation, curating, repairing, canRetry, retry: () => retryAction.current?.() };
}

export function mergeCuration(previous: JourneyCuration, next: JourneyCuration): JourneyCuration {
  const places = new Map(previous.places.map(p => [p.placeId, p]));
  next.places.forEach(p => places.set(p.placeId, p));
  return {
    ...next,
    generated: places.size > 0,
    intro: next.intro || previous.intro,
    closing: next.closing || previous.closing,
    reviews: { ...previous.reviews, ...next.reviews },
    places: [...places.values()].sort((a, b) => a.rank - b.rank),
  };
}

export function useChapterReveal(lead: string | null, reduce: boolean, ready: number) {
  const [leadDone, setLeadDone] = useState(!lead || Boolean(reduce));
  const [revealed, setRevealed] = useState(0);
  useEffect(() => { if(!lead) setLeadDone(true); }, [lead]);
  const visibleCount = reduce ? ready : Math.min(ready, revealed);
  useEffect(() => {
    if (!leadDone || reduce || revealed >= ready) return;
    const timer = window.setTimeout(() => setRevealed(n => n + 1), revealed ? 420 : 0);
    return () => window.clearTimeout(timer);
  }, [leadDone, reduce, ready, revealed]);

  return { leadDone, setLeadDone, visibleCount };
}
