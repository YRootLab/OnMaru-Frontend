import { describe, expect, it } from "vitest";
import { adminPlannerStatusExamples } from "../infrastructure/fixtures/adminPlannerStatusExamples";
import { parseAdminPlannerStatus } from "./adminPlannerStatus";

describe("parseAdminPlannerStatus", () => {
  it("preserves literal zero and null unavailable values from the delivered examples", () => {
    expect(
      parseAdminPlannerStatus(adminPlannerStatusExamples.OK),
    ).toMatchObject({ pending: 0, oldestSeconds: 0 });
    expect(
      parseAdminPlannerStatus(adminPlannerStatusExamples.UNKNOWN),
    ).toMatchObject({ sampledAt: null, pending: null, oldestSeconds: null });
  });

  it("rejects malformed counters instead of inventing defaults", () => {
    expect(() =>
      parseAdminPlannerStatus({
        ...adminPlannerStatusExamples.OK,
        sinceStart: {},
      }),
    ).toThrow("Invalid planner status payload");
  });
});
