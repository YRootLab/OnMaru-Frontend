import { describe, expect, it } from "vitest";
import { CursorSendGate, type CursorCoordinates } from "./cursorSendGate";

describe("CursorSendGate", () => {
  it("caps changed coordinate sends below 15 per second", () => {
    const gate = new CursorSendGate();
    const sent: CursorCoordinates[] = [];
    for (let now = 0; now < 1_000; now += 1) {
      gate.send({ lat: 35 + now / 100_000, lng: 127 }, now, (value) =>
        sent.push(value),
      );
    }
    expect(sent).toHaveLength(13);
  });

  it("sends only changed coordinates and immediately clears on hide", () => {
    const gate = new CursorSendGate();
    const sent: CursorCoordinates[] = [];
    const transmit = (value: CursorCoordinates) => sent.push(value);
    expect(gate.send({ lat: 35, lng: 127 }, 0, transmit)).toBe(true);
    expect(gate.send({ lat: 35, lng: 127 }, 100, transmit)).toBe(false);
    expect(gate.send({ lat: null, lng: null }, 101, transmit)).toBe(true);
    expect(sent).toEqual([
      { lat: 35, lng: 127 },
      { lat: null, lng: null },
    ]);
  });

  it("does not replay a dropped coordinate after reset or reconnect", () => {
    const gate = new CursorSendGate();
    const sent: CursorCoordinates[] = [];
    gate.send({ lat: 35, lng: 127 }, 0, (value) => sent.push(value));
    gate.send({ lat: 36, lng: 128 }, 10, (value) => sent.push(value));
    gate.reset();
    expect(
      gate.send({ lat: null, lng: null }, 11, (value) => sent.push(value)),
    ).toBe(false);
    expect(sent).toEqual([{ lat: 35, lng: 127 }]);
  });

  it("reserves an immediate clear while capping alternating positions and clears", () => {
    const gate = new CursorSendGate();
    const sentAt: number[] = [];
    for (let now = 0; now < 2_000; now += 1) {
      const moved = gate.send({ lat: 35, lng: 127 }, now, () =>
        sentAt.push(now),
      );
      if (moved) {
        expect(
          gate.send({ lat: null, lng: null }, now, () => sentAt.push(now)),
        ).toBe(true);
      }
    }

    expect(sentAt.length).toBeGreaterThan(15);
    for (const now of sentAt) {
      expect(
        sentAt.filter((at) => at > now - 1_000 && at <= now).length,
      ).toBeLessThanOrEqual(15);
    }
  });
});
