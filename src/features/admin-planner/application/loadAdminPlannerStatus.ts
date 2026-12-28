import type { AdminPlannerStatus } from "../domain/adminPlannerStatus";

export interface AdminPlannerStatusReader {
  getStatus(signal: AbortSignal): Promise<AdminPlannerStatus>;
}

export type LoadAdminPlannerStatus = (
  signal: AbortSignal,
) => Promise<AdminPlannerStatus>;

export function createLoadAdminPlannerStatus(
  reader: AdminPlannerStatusReader,
): LoadAdminPlannerStatus {
  return (signal) => reader.getStatus(signal);
}
