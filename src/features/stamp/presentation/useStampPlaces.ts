import { useEffect, useState } from 'react';
import { findStampPlaces, type StampPlace } from '../application/findStampPlaces';
import { searchStampPlaces } from '../infrastructure/searchStampPlaces';
import { defaultStampRepository } from '../infrastructure/stampRepository';

export function useStampPlaces(code: string) {
  const [attempt, setAttempt] = useState(0);
  const [result, setResult] = useState<{ code: string; attempt: number; places: StampPlace[]; failed: boolean }>();
  useEffect(() => {
    const abort = new AbortController();
    void findStampPlaces(code, searchStampPlaces, defaultStampRepository, abort.signal).then(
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
