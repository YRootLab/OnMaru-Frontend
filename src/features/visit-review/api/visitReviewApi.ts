import { USE_MOCK } from '@/shared/api';
import { createFixtureVisitReviewRepository, createVisitReviewRepository } from '../infrastructure/visitReviewRepository';

export type { VisitReviewRepository } from '../application/ports';
export { createVisitReviewRepository };

// My page fixtures include author profiles. Map fixtures omit them.
export const fixtureVisitReviewRepository = createFixtureVisitReviewRepository({
  'review-jeonju-1': { displayName: '고요한 마루 4821', characterId: 'CHARACTER_03', backgroundId: 'BACKGROUND_05' },
  'review-jeonju-2': { displayName: '한옥 산책자', characterId: 'CHARACTER_07', backgroundId: 'BACKGROUND_02' },
});

export const defaultVisitReviewRepository = USE_MOCK ? fixtureVisitReviewRepository : createVisitReviewRepository();
