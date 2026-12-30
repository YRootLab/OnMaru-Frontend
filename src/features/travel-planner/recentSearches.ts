import { createRecentSearchStore } from './infrastructure/recentSearches';

export const recentPlaceSearchStore = createRecentSearchStore(() => window.sessionStorage);
