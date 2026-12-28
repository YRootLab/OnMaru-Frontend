// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AdminSidebar } from "./AdminSidebar";

const { useAdminAuth } = vi.hoisted(() => ({ useAdminAuth: vi.fn() }));

vi.mock("next/navigation", () => ({ usePathname: () => "/admin/planner" }));
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) => (
    <a href={href} {...props}>
      {children}
    </a>
  ),
}));
vi.mock("@/features/admin/hooks/useAdminAuth", () => ({ useAdminAuth }));
vi.mock("@/features/admin/hooks/useAdminNavigationCounts", () => ({
  useAdminNavigationCounts: () => ({ newReviews: 0, pendingReports: 0 }),
}));

describe("AdminSidebar planner access", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("shows the travel planner navigation only to ADMIN users", () => {
    useAdminAuth.mockReturnValue({
      user: { nickname: "관리자" },
      role: "ADMIN",
      isAdmin: true,
      logout: vi.fn(),
    });
    const view = render(<AdminSidebar />);
    expect(
      screen.getByRole("link", { name: /여행 플래너/ }).getAttribute("href"),
    ).toBe("/admin/planner");

    useAdminAuth.mockReturnValue({
      user: { nickname: "에디터" },
      role: "EDITOR",
      isAdmin: false,
      logout: vi.fn(),
    });
    view.rerender(<AdminSidebar />);
    expect(screen.queryByRole("link", { name: /여행 플래너/ })).toBeNull();
  });
});
