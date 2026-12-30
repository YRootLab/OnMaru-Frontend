import { stampCatalog } from '../stampCatalog';
import { useEffect, useState } from 'react';
import { type StampPlace } from '../application/findStampPlaces';

export function useStampPlaces(code: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ code: string; attempt: number; places: StampPlace[]; failed: boolean }>();
  useEffect(() => {
    const abort = new AbortController();
    void stampCatalog.places(code, abort.signal).then(
      places => { if (!abort.signal.aborted) setResult({ code, attempt, places, failed: false }); },
      () => { if (!abort.signal.aborted) setResult({ code, attempt, places: [], failed: true }); },
    );
    return () => abort.abort();
  }, [code, attempt]);
  return {
    result: result?.code === code && result.attempt === attempt ? result : null,
    retry: () => setAttempt(value => value + 1),
  };
}
