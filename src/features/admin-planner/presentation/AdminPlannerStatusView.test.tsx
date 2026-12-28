// @vitest-environment jsdom

import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { adminPlannerStatusExamples } from "../infrastructure/fixtures/adminPlannerStatusExamples";
import { AdminPlannerStatusView } from "./AdminPlannerStatusView";

describe("AdminPlannerStatusView", () => {
  afterEach(cleanup);

  it("shows sampled time first, preserves documented counter order, and renders literal zero", () => {
    render(
      <AdminPlannerStatusView
        data={adminPlannerStatusExamples.OK}
        loading={false}
        refreshing={false}
        error={null}
        lastSuccessAt="2026-12-28T08:21:00Z"
        onRetry={vi.fn()}
      />,
    );

    const statusRegion = screen.getByTestId("planner-status-summary");
    expect(within(statusRegion).getByText("정상")).toBeTruthy();
    expect(within(statusRegion).getByText(/2026/)).toBeTruthy();
    expect(
      screen
        .getAllByTestId("planner-metric")
        .map((node) => node.getAttribute("data-metric")),
    ).toEqual([
      "localSockets",
      "localPlans",
      "subscriber",
      "pending",
      "oldestSeconds",
      "PUBLISH_RETRY",
      "SUBSCRIBER_FAILURE",
      "DELIVERY_FAILURE",
      "CURSOR_DROP",
      "SERVER_ERROR",
      "CONFLICT",
    ]);
    expect(screen.getAllByText("0").length).toBeGreaterThan(1);
  });

  it("shows unavailable text rather than inventing numbers for null UNKNOWN values", () => {
    render(
      <AdminPlannerStatusView
        data={adminPlannerStatusExamples.UNKNOWN}
        loading={false}
        refreshing={false}
        error={null}
        lastSuccessAt="2026-12-28T08:21:00Z"
        onRetry={vi.fn()}
      />,
    );
    expect(screen.getByText("관측 불가")).toBeTruthy();
    expect(screen.getAllByText("확인 불가")).toHaveLength(3);
    expect(
      screen.getByText("DB 연결과 상태 수집을 먼저 확인하세요."),
    ).toBeTruthy();
  });

  it("distinguishes proxy authorization failure from transport failure and offers retry", () => {
    const retry = vi.fn();
    const { rerender } = render(
      <AdminPlannerStatusView
        data={null}
        loading={false}
        refreshing={false}
        error={{ kind: "forbidden" }}
        lastSuccessAt={null}
        onRetry={retry}
      />,
    );
    expect(screen.getByText("접근 권한이 없습니다")).toBeTruthy();

    rerender(
      <AdminPlannerStatusView
        data={adminPlannerStatusExamples.OK}
        loading={false}
        refreshing={false}
        error={{ kind: "failure" }}
        lastSuccessAt="2026-12-28T08:21:00Z"
        onRetry={retry}
      />,
    );
    expect(screen.getByText("상태 조회에 실패했습니다.")).toBeTruthy();
    expect(screen.getByText(/마지막 성공/)).toBeTruthy();
    screen.getByRole("button", { name: "다시 시도" }).click();
    expect(retry).toHaveBeenCalledTimes(1);
  });
});
