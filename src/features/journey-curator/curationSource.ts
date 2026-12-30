import {
  markCurationBusy,
  streamJourneyCuration,
  type CurationStreamUpdate,
} from "./api/journeyCurationApi";

export type { CurationPlace, CurationReview, JourneyCuration } from "./api/journeyCurationApi";

// Pair the busy indicator with this subscription, including a synchronous cache hit.
export function subscribeToCuration(
  explorationId: string,
  runId: string,
  query: string | null,
  onUpdate: (update: CurationStreamUpdate) => void,
) {
  const release = markCurationBusy();
  const stop = streamJourneyCuration(explorationId, runId, query, (update) => {
    onUpdate(update);
    if (update.done) release();
  });
  return () => {
    stop();
    release();
  };
}
