// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { normalizeApiError } from "@/lib/api/errors";
import { adminPlannerStatusExamples } from "../infrastructure/fixtures/adminPlannerStatusExamples";
import { useAdminPlannerStatus } from "./useAdminPlannerStatus";

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

async function flushMicrotasks() {
  await act(async () => {
    await Promise.resolve();
    await Promise.resolve();
  });
}

describe("useAdminPlannerStatus", () => {
  let visibility: DocumentVisibilityState;

  beforeEach(() => {
    vi.useFakeTimers();
    visibility = "visible";
    vi.spyOn(document, "visibilityState", "get").mockImplementation(
      () => visibility,
    );
  });

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("requests immediately and schedules the next request ten seconds after completion without overlap", async () => {
    const first = deferred<typeof adminPlannerStatusExamples.OK>();
    const second = deferred<typeof adminPlannerStatusExamples.OK>();
    const load = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);

    renderHook(() => useAdminPlannerStatus({ enabled: true, load }));
    expect(load).toHaveBeenCalledTimes(1);

    await act(() => vi.advanceTimersByTimeAsync(30_000));
    expect(load).toHaveBeenCalledTimes(1);

    await act(async () => {
      first.resolve(adminPlannerStatusExamples.OK);
      await first.promise;
    });
    await act(() => vi.advanceTimersByTimeAsync(9_999));
    expect(load).toHaveBeenCalledTimes(1);
    await act(() => vi.advanceTimersByTimeAsync(1));
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("pauses while hidden and refreshes immediately when visible", async () => {
    const load = vi.fn().mockResolvedValue(adminPlannerStatusExamples.OK);
    renderHook(() => useAdminPlannerStatus({ enabled: true, load }));
    await act(async () => {
      await Promise.resolve();
    });

    visibility = "hidden";
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    await act(() => vi.advanceTimersByTimeAsync(30_000));
    expect(load).toHaveBeenCalledTimes(1);

    visibility = "visible";
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("restarts after Strict Mode aborts the first mount request", async () => {
    const load = vi.fn(
      async (_signal: AbortSignal) => adminPlannerStatusExamples.OK,
    );
    const { result } = renderHook(
      () => useAdminPlannerStatus({ enabled: true, load }),
      {
        wrapper: StrictMode,
      },
    );

    await flushMicrotasks();
    expect(load).toHaveBeenCalledTimes(2);
    expect(load.mock.calls[0][0].aborted).toBe(true);
    expect(result.current.data?.state).toBe("OK");
  });

  it("ignores an aborted stale response after a visible refresh finishes", async () => {
    const first = deferred<typeof adminPlannerStatusExamples.WARNING>();
    const second = deferred<typeof adminPlannerStatusExamples.OK>();
    const load = vi
      .fn()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second.promise);
    const { result } = renderHook(() =>
      useAdminPlannerStatus({ enabled: true, load }),
    );

    visibility = "hidden";
    act(() => document.dispatchEvent(new Event("visibilitychange")));
    visibility = "visible";
    act(() => document.dispatchEvent(new Event("visibilitychange")));

    await act(async () => {
      second.resolve(adminPlannerStatusExamples.OK);
      await second.promise;
    });
    expect(result.current.data?.state).toBe("OK");
    await act(async () => {
      first.resolve(adminPlannerStatusExamples.WARNING);
      await first.promise;
    });
    expect(result.current.data?.state).toBe("OK");
  });

  it("aborts and clears operational data when authorization is removed", async () => {
    const pending = deferred<typeof adminPlannerStatusExamples.OK>();
    let signal: AbortSignal | undefined;
    const load = vi.fn((nextSignal: AbortSignal) => {
      signal = nextSignal;
      return pending.promise;
    });
    const { result, rerender } = renderHook(
      ({ enabled }) => useAdminPlannerStatus({ enabled, load }),
      { initialProps: { enabled: true } },
    );

    rerender({ enabled: false });
    expect(signal?.aborted).toBe(true);
    expect(result.current.data).toBeNull();

    await act(async () => {
      pending.resolve(adminPlannerStatusExamples.OK);
      await pending.promise;
    });
    expect(result.current.data).toBeNull();
  });

  it.each([
    [401, "AUTH_REQUIRED", "auth-required"],
    [403, "HTTP_403", "forbidden"],
    [500, "SERVER_ERROR", "failure"],
  ] as const)(
    "classifies HTTP %s and stops polling after authentication or authorization failure",
    async (status, code, kind) => {
      const load = vi
        .fn()
        .mockRejectedValue(normalizeApiError(status, { code }));
      const { result } = renderHook(() =>
        useAdminPlannerStatus({ enabled: true, load }),
      );
      await flushMicrotasks();
      expect(result.current.error?.kind).toBe(kind);

      await act(() => vi.advanceTimersByTimeAsync(10_000));
      await flushMicrotasks();
      expect(load).toHaveBeenCalledTimes(status === 500 ? 2 : 1);
    },
  );
});
