import type { RecentSearchStore } from '../application/recentSearches';
import { recentSearches } from '../domain/recentSearches';

const key = 'onmaru.planner.recentSearches.v1';
// Tab-local history survives reload, but never acts as an authentication cache.
export function createRecentSearchStore(storage: () => Storage): RecentSearchStore {
  return {
    read(owner) {
      try {
        const saved = JSON.parse(storage().getItem(key) ?? 'null');
        return saved?.owner === owner ? recentSearches(saved.queries) : [];
      } catch { return []; }
    },
    write(owner, queries) {
      try { storage().setItem(key, JSON.stringify({ owner, queries: recentSearches(queries) })); }
      catch { /* Disabled storage must not prevent a place search. */ }
    },
    clear() {
      try { storage().removeItem(key); } catch { /* Storage is optional. */ }
    },
  };
}
