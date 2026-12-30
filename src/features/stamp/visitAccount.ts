import { USE_MOCK } from '@/shared/api';
import { stampRewardsEnabled } from './application/rewardFeature';
export { recordAppVisit } from './infrastructure/appVisitHttp';
export const appVisitsEnabled = stampRewardsEnabled && !USE_MOCK;
