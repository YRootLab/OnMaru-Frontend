import { describe, expect, it } from "vitest";
import {
  acceptRevisionSignal,
  confirmRevision,
  createPlanView,
  normalizePlanDays,
  releaseRevisionRequest,
  summarizeRecovery,
  type RevisionState,
} from "./collaboration";

const initial = (): RevisionState => ({
  confirmedRevision: 41,
  requestedRevision: 41,
  confirmedOpIds: new Set(),
});

describe("planner revision ordering", () => {
  it.each(["HTTP first", "PLAN_CHANGED first"])(
    "%s applies revision 42 once",
    () => {
      const first = acceptRevisionSignal(initial(), {
        revision: 42,
        opId: "op-42",
      });
      expect(first.effect).toEqual({ type: "read", revision: 42 });
      expect(
        acceptRevisionSignal(first.state, { revision: 42, opId: "op-42" })
          .effect.type,
      ).toBe("ignore");
      const confirmed = confirmRevision(first.state, 42, ["op-42"]);
      expect(
        acceptRevisionSignal(confirmed, { revision: 42, opId: "op-42" }).effect,
      ).toEqual({
        type: "ignore",
      });
    },
  );

  it("lets a subsequent PLAN_HEAD retry the latest failed read or gap recovery", () => {
    const first = acceptRevisionSignal(initial(), { revision: 42 });
    const latest = acceptRevisionSignal(first.state, { revision: 43 });
    expect(releaseRevisionRequest(latest.state, 42)).toBe(latest.state);

    const released = releaseRevisionRequest(latest.state, 43);
    expect(acceptRevisionSignal(released, { revision: 43 }).effect).toEqual({
      type: "changes",
      after: 41,
      targetRevision: 43,
    });
  });

  it("ignores duplicate and stale notifications while requesting gap recovery", () => {
    const state = confirmRevision(initial(), 42, ["op-42"]);
    expect(acceptRevisionSignal(state, { revision: 41 }).effect.type).toBe(
      "ignore",
    );
    expect(acceptRevisionSignal(state, { revision: 42 }).effect.type).toBe(
      "ignore",
    );
    expect(acceptRevisionSignal(state, { revision: 44 }).effect).toEqual({
      type: "changes",
      after: 42,
      targetRevision: 44,
    });
  });
});

describe("planner gap and reconnect recovery", () => {
  it("merges contiguous change pages through the target revision", () => {
    expect(
      summarizeRecovery(41, 43, [
        {
          items: [
            {
              revision: 42,
              opId: "42",
              changedDayIds: ["day-b"],
              metaChanged: false,
            },
            {
              revision: 43,
              opId: "43",
              changedDayIds: ["day-a", "day-b"],
              metaChanged: true,
            },
          ],
          throughRevision: 43,
          hasMore: false,
        },
      ]),
    ).toEqual({
      kind: "changes",
      throughRevision: 43,
      changedDayIds: ["day-b", "day-a"],
      metaChanged: true,
    });
  });

  it("falls back to a full read when retained history has a gap", () => {
    expect(
      summarizeRecovery(41, 43, [
        {
          items: [
            {
              revision: 43,
              opId: "43",
              changedDayIds: ["day-a"],
              metaChanged: false,
            },
          ],
          throughRevision: 43,
          hasMore: false,
        },
      ]).kind,
    ).toBe("full-read");
  });

  it("preserves date and stop order after reconnect reads", () => {
    const days = normalizePlanDays([
      {
        dayId: "day-b",
        date: "2027-01-17",
        stops: [
          { stopId: "b2", placeId: "p2", position: 2, point: null },
          { stopId: "b1", placeId: "p1", position: 1, point: null },
        ],
      },
      { dayId: "day-a", date: "2027-01-16", stops: [] },
    ]);
    expect(days.map(({ dayId }) => dayId)).toEqual(["day-a", "day-b"]);
    expect(days[1].stops.map(({ stopId }) => stopId)).toEqual(["b1", "b2"]);
  });
});

describe("planner list and map consistency", () => {
  it("keys both projections by server stopId and retains repeat place visits", () => {
    const view = createPlanView([
      {
        dayId: "day-a",
        date: "2027-01-16",
        stops: [
          {
            stopId: "server-stop-1",
            placeId: "repeat-place",
            position: 1,
            point: { lat: 35, lng: 127 },
          },
          {
            stopId: "server-stop-2",
            placeId: "repeat-place",
            position: 2,
            point: { lat: 35.1, lng: 127.1 },
          },
        ],
      },
    ]);
    expect(view.list.map(({ stopId }) => stopId)).toEqual([
      "server-stop-1",
      "server-stop-2",
    ]);
    expect(view.map.map(({ stopId }) => stopId)).toEqual([
      "server-stop-1",
      "server-stop-2",
    ]);
  });
});
