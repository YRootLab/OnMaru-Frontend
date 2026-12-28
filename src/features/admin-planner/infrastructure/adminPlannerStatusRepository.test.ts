import { describe, expect, it, vi } from "vitest";
import { adminPlannerStatusExamples } from "./fixtures/adminPlannerStatusExamples";
import { createAdminPlannerStatusRepository } from "./adminPlannerStatusRepository";

describe("admin planner status repository", () => {
  it("requests the admin planner endpoint with cancellation and without transport retries", async () => {
    const fetcher = vi.fn().mockResolvedValue(adminPlannerStatusExamples.OK);
    const repository = createAdminPlannerStatusRepository(fetcher);
    const controller = new AbortController();

    await expect(repository.getStatus(controller.signal)).resolves.toEqual(
      adminPlannerStatusExamples.OK,
    );
    expect(fetcher).toHaveBeenCalledWith("/admin/dashboard/planner", {
      method: "GET",
      cache: "no-store",
      retry: false,
      signal: controller.signal,
    });
  });
});
