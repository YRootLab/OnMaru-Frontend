// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminPlannerStatusScreen } from "./AdminPlannerStatusScreen";

const { useAdminAuth } = vi.hoisted(() => ({ useAdminAuth: vi.fn() }));
vi.mock("@/features/admin/hooks/useAdminAuth", () => ({ useAdminAuth }));

describe("AdminPlannerStatusScreen access", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("does not request operational data for a non-admin member", () => {
    const load = vi.fn();
    useAdminAuth.mockReturnValue({ isAdmin: false });
    render(<AdminPlannerStatusScreen load={load} />);

    expect(screen.getByText("접근 권한이 없습니다")).toBeTruthy();
    expect(load).not.toHaveBeenCalled();
  });
});
