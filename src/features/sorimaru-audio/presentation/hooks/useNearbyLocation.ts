import { useEffect, useRef, useState } from 'react';
import type { SorimaruRepository } from '../../application/SorimaruRepository';
import type { SorimaruStorySummary } from '../../domain/sorimaruStory';

type Phase = 'locationDefault' | 'locationSearching' | 'nearbyLoading' | 'locationFound'
  | 'locationEmpty' | 'locationDenied' | 'locationUnsupported' | 'locationTimeout'
  | 'locationUnavailable' | 'nearbyFailed';

export function useNearbyLocation(
  repository: Pick<SorimaruRepository, 'listNearbyStories'>,
  initial: SorimaruStorySummary[] | undefined,
  onLocationChange?: (lat: number, lng: number) => void,
) {
  const [phase, setPhase] = useState<Phase>('locationDefault');
  const [results, setResults] = useState<SorimaruStorySummary[] | null>(null);
  const current = useRef<(() => void) | null>(null);
  useEffect(() => () => { current.current?.(); }, []);

  function locate() {
    if (current.current) return;
    if (!navigator.geolocation) {
      setPhase('locationUnsupported');
      return;
    }

    // Permission prompts may outlive the browser's geolocation timeout.
    let timer: number;
    function cancel() {
      window.clearTimeout(timer);
      current.current = null;
    }
    function finish(next: Phase, items?: SorimaruStorySummary[]) {
      if (current.current !== cancel) return;
      cancel();
      if (items) setResults(items);
      setPhase(next);
    }
    current.current = cancel;
    setPhase('locationSearching');
    timer = window.setTimeout(() => finish('locationTimeout'), 10000);
    try {
      navigator.geolocation.getCurrentPosition(async ({ coords }) => {
        if (current.current !== cancel) return;
        window.clearTimeout(timer);
        setPhase('nearbyLoading');
        timer = window.setTimeout(() => finish('nearbyFailed'), 10000);
        try {
          onLocationChange?.(coords.latitude, coords.longitude);
          const page = await repository.listNearbyStories(coords.latitude, coords.longitude, 3000);
          finish(page.items.length ? 'locationFound' : 'locationEmpty', page.items);
        } catch {
          finish('nearbyFailed');
        }
      }, error => {
        finish(error.code === 1 ? 'locationDenied' : error.code === 3 ? 'locationTimeout' : 'locationUnavailable');
      }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    } catch {
      finish('locationUnavailable');
    }
  }

  return {
    locate, phase, stories: results ?? initial ?? [],
    busy: phase === 'locationSearching' || phase === 'nearbyLoading',
  };
}
