import type { AdminPlannerStatus } from '../domain/adminPlannerStatus';

export type PlannerStatusResult =
  | { kind: 'success'; data: AdminPlannerStatus }
  | { kind: 'unauthorized' | 'forbidden' | 'failed' };

export type ReadPlannerStatus = (signal: AbortSignal) => Promise<PlannerStatusResult>;
