import { findStampPlaces } from './application/findStampPlaces';
import { loadStampEligibility } from './application/loadStampEligibility';
import { searchStampPlaces } from './infrastructure/searchStampPlaces';
import { defaultStampRepository } from './infrastructure/stampRepository';
import { createStampRankingController } from './presentation/stampRankingController';

export const stampCatalog = {
  load: () => defaultStampRepository.getCatalog(),
  eligibility: (ids: string[]) => loadStampEligibility(defaultStampRepository, ids),
  places: (code: string, signal: AbortSignal) =>
    findStampPlaces(code, searchStampPlaces, defaultStampRepository, signal),
  createRanking: () => createStampRankingController(defaultStampRepository),
};
