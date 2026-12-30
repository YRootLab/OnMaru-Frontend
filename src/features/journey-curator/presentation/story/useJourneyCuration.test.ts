// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import type { subscribeToCuration } from "../../curationSource";
import { useJourneyCuration } from "./useJourneyCuration";

it("keeps 2, 3 and 5 visible while one retry restores 1 and 4", () => {
  vi.useFakeTimers();
  const callbacks: Parameters<typeof subscribeToCuration>[3][] = [];
  const subscribe: typeof subscribeToCuration = (_, __, ___, callback) => {
    callbacks.push(callback);
    return () => {};
  };
  const update = (ranks: number[], done: boolean) => ({
    done,
    curation: {
      intro: "", closing: "", reviews: {}, generated: ranks.length > 0,
      places: ranks.map(rank => ({
        rank, placeId: String(rank), tasteTitle: "", vibeTags: [],
        whyForYou: "", highlight: "", bestFor: "",
      })),
    },
  });
  const { result, unmount } = renderHook(() => useJourneyCuration(subscribe, "exp", "run"));
  try {
    act(() => callbacks[0](update([2, 3, 5], true)));
    expect(result.current.canRetry).toBe(false);
    act(() => { vi.advanceTimersByTime(5200); });
    act(() => { result.current.retry(); result.current.retry(); });
    expect(callbacks).toHaveLength(2);
    act(() => callbacks[1](update([], false)));
    expect(result.current.curating).toBe(false);
    expect(result.current.repairing).toBe(true);
    expect(result.current.curation?.places.map(p => p.rank)).toEqual([2, 3, 5]);
    act(() => callbacks[1](update([4, 1], true)));
    expect(result.current.curation?.places.map(p => p.rank)).toEqual([1, 2, 3, 4, 5]);
    expect(result.current.repairing).toBe(false);
  } finally {
    unmount();
    vi.useRealTimers();
  }
});
