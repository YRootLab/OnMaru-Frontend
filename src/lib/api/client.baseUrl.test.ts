import { describe, expect, it, vi } from "vitest";
import { apiRequest, getApiV1BaseUrl, resetApiClientForTests } from "./client";

describe("API base URL normalization", () => {
  it("does not duplicate api/v1 when the configured base already includes it", async () => {
    const fetcher = vi.fn(
      async () => new Response(JSON.stringify({ ok: true })),
    );
    resetApiClientForTests({
      baseUrl: "https://api.onmaru.test/api/v1/",
      fetcher: fetcher as unknown as typeof fetch,
    });

    await apiRequest("/admin/dashboard/planner", { retry: false });

    expect(getApiV1BaseUrl()).toBe("https://api.onmaru.test/api/v1");
    expect(fetcher).toHaveBeenCalledWith(
      "https://api.onmaru.test/api/v1/admin/dashboard/planner",
      expect.objectContaining({ method: "GET" }),
    );
  });
});
