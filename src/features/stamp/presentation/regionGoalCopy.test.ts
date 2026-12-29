import { describe, expect, it } from "vitest";
import { getRegionGoalDescription } from "./regionGoalCopy";

describe("getRegionGoalDescription", () => {
  it("uses the server goal count in the completed message", () => {
    expect(getRegionGoalDescription(0, 7)).toContain(
      "7개 권역 방문을 모두 달성했어요.",
    );
  });

  it("reports the number of remaining regions before the goal is met", () => {
    expect(getRegionGoalDescription(2, 7)).toContain(
      "새 권역 2곳을 더 방문하면 돼요.",
    );
  });
});
