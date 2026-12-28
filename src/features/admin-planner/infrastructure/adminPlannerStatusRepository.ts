import type { AdminPlannerStatusReader } from "../application/loadAdminPlannerStatus";
import { parseAdminPlannerStatus } from "../domain/adminPlannerStatus";
import { apiRequest } from "@/lib/api/client";

type PlannerFetcher = (
  path: string,
  options: {
    method: "GET";
    cache: "no-store";
    retry: false;
    signal: AbortSignal;
  },
) => Promise<unknown>;

const defaultFetcher: PlannerFetcher = (path, options) =>
  apiRequest(path, options);

export function createAdminPlannerStatusRepository(
  fetcher: PlannerFetcher = defaultFetcher,
): AdminPlannerStatusReader {
  return {
    async getStatus(signal) {
      return parseAdminPlannerStatus(
        await fetcher("/admin/dashboard/planner", {
          method: "GET",
          cache: "no-store",
          retry: false,
          signal,
        }),
      );
    },
  };
}

export const adminPlannerStatusRepository =
  createAdminPlannerStatusRepository();
