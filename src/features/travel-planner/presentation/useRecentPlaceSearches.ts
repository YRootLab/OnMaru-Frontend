import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '@/features/auth';
import { recentSearches } from '../domain/recentSearches';
import { recentPlaceSearchStore as store } from '../recentSearches';

export function useRecentPlaceSearches() {
  const { user, isLoggedIn, isLoading } = useAuth();
  const owner = !isLoading && isLoggedIn ? user?.id : undefined;
  const [saved, setSaved] = useState<{ owner?: string; queries: string[] }>({ queries: [] });
  useEffect(() => {
    setSaved({ owner, queries: owner ? store.read(owner) : [] });
    const clear = () => { store.clear(); setSaved({ owner, queries: [] }); };
    window.addEventListener('onmaru:session-changed', clear);
    return () => window.removeEventListener('onmaru:session-changed', clear);
  }, [owner]);
  const update = useCallback((change: (queries: string[]) => string[]) => {
    if (!owner) return;
    const queries = recentSearches(change(store.read(owner)));
    store.write(owner, queries);
    setSaved({ owner, queries });
  }, [owner]);
  const remember = useCallback((query: string) => update((items) => [query, ...items]), [update]);
  const remove = (query: string) => update((items) => items.filter((item) => item !== query));
  const clear = () => update(() => []);
  return { queries: saved.owner === owner ? saved.queries : [], remember, remove, clear };
}
