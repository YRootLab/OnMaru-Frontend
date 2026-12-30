import { defaultVisitReviewRepository } from './infrastructure/visitReviewRepository';
import {
  createVisitReviewWarmth,
  listPlaceReviewWarmths,
  listReviewWarmths,
  listSelectableVisitReviewRegions,
} from './application/visitReviewUseCases';

export const visitReviews = {
  create: createVisitReviewWarmth.bind(null, defaultVisitReviewRepository),
  listByPlace: listPlaceReviewWarmths.bind(null, defaultVisitReviewRepository),
  list: listReviewWarmths.bind(null, defaultVisitReviewRepository),
  listRegions: listSelectableVisitReviewRegions.bind(null, defaultVisitReviewRepository),
};
