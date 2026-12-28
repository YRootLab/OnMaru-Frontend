import { describe, expect, it } from "vitest";
import { mergeCursorBatch, removeMemberCursor } from "./collaborationCursor";
import type { CursorState, Member } from "../collaboration/types";

const member = (memberId: string, online = true): Member => ({
  memberId,
  displayName: memberId,
  role: "MEMBER",
  joinedAt: "",
  online,
});

const cursor = (memberId: string, lat = 35, lng = 127): CursorState => ({
  memberId,
  displayName: memberId,
  lat,
  lng,
});

describe("mergeCursorBatch", () => {
  it("merges members across partial server batches", () => {
    const next = mergeCursorBatch(
      [cursor("member-a")],
      [cursor("member-b", 36, 128)],
      "me",
      [member("member-a"), member("member-b")],
    );
    expect(next.map(({ memberId }) => memberId)).toEqual([
      "member-a",
      "member-b",
    ]);
  });

  it("hides own cursors and clears null coordinates", () => {
    const next = mergeCursorBatch(
      [cursor("member-a")],
      [cursor("me"), { ...cursor("member-a"), lat: null, lng: null }],
      "me",
      [member("me"), member("member-a")],
    );
    expect(next).toEqual([]);
  });

  it("does not let a stale cursor packet revive an offline member", () => {
    expect(
      mergeCursorBatch([], [cursor("member-a")], "me", [
        member("member-a", false),
      ]),
    ).toEqual([]);
  });
});

describe("removeMemberCursor", () => {
  it("removes the offline member without changing other cursors", () => {
    expect(
      removeMemberCursor([cursor("member-a"), cursor("member-b")], "member-a"),
    ).toEqual([cursor("member-b")]);
  });
});
