import { performance } from "node:perf_hooks";
import { describe, expect, it } from "vitest";
import { CursorSendGate } from "../../map/application/cursorSendGate";
import { createPlanView, type PlanDay } from "./collaboration";

const percentile = (samples: number[], ratio: number) => {
  const sorted = [...samples].sort((a, b) => a - b);
  return sorted[Math.ceil(sorted.length * ratio) - 1];
};

describe("planner collaboration fixture measurements", () => {
  it("records cursor frequency and peer-apply CPU latency", () => {
    let legacyCursorSends = 0;
    let legacyLastSentAt = 0;
    for (let now = 0; now < 1_000; now += 1) {
      if (now - legacyLastSentAt < 100) continue;
      legacyLastSentAt = now;
      legacyCursorSends += 1;
    }

    const gate = new CursorSendGate();
    let cursorSends = 0;
    for (let now = 0; now < 1_000; now += 1) {
      gate.send({ lat: 35 + now / 100_000, lng: 127 }, now, () => {
        cursorSends += 1;
      });
    }

    const days: PlanDay[] = Array.from({ length: 60 }, (_, day) => ({
      dayId: `day-${day}`,
      date: `2027-02-${String(day + 1).padStart(2, "0")}`,
      stops: Array.from({ length: 20 }, (_, stop) => ({
        stopId: `server-stop-${day}-${stop}`,
        placeId: `synthetic-place-${stop % 5}`,
        position: 20 - stop,
        point: { lat: 35 + day / 1_000, lng: 127 + stop / 1_000 },
      })),
    })).reverse();

    let lastListLength = 0;
    const samples = Array.from({ length: 1_000 }, () => {
      const startedAt = performance.now();
      const view = createPlanView(days);
      const elapsed = performance.now() - startedAt;
      lastListLength = view.list.length;
      return elapsed;
    });
    expect(lastListLength).toBe(1_200);

    const measurement = {
      cursorInputSamples: 1_000,
      legacyCursorSends,
      cursorSends,
      cursorSendsPerSecond: cursorSends,
      peerApplySamples: samples.length,
      peerApplyP95Ms: Number(percentile(samples, 0.95).toFixed(3)),
      node: process.version,
      platform: `${process.platform}-${process.arch}`,
    };
    console.info(`COLLAB_FIXTURE_MEASUREMENT ${JSON.stringify(measurement)}`);

    expect(cursorSends).toBeLessThanOrEqual(15);
    expect(legacyCursorSends).toBe(9);
    expect(measurement.peerApplyP95Ms).toBeGreaterThanOrEqual(0);
  });
});
