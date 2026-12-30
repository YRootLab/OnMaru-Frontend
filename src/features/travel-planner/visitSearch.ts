import { visitQueries } from './application/visitQueries';
import { discovery } from './infrastructure/visitSearch';

export const placeSearchQueries = visitQueries(discovery);
