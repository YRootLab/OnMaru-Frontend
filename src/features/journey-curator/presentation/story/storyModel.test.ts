import { describe, expect, it } from "vitest";
import type { CurationPlace } from "../../curationSource";
import type { PlaceResource } from "../../types/exploration.types";
import { chapterText, requestedPlaceCount, storyRows } from "./storyModel";

function place(id: string): PlaceResource {
  return {
    ref: { type: "PLACE", id },
    regionRef: { type: "REGION", id: "region" },
    title: id, category: "한옥", summary: "한옥 마당. 돌담길.",
    image: null, location: null, sourceRefs: [], unavailableFields: [],
  };
}

const last: CurationPlace = {
  placeId: "last", rank: 1, tasteTitle: "", vibeTags: [],
  whyForYou: "한옥 마당.", highlight: "  돌담길  ", bestFor: "",
};

describe("journey story presentation", () => {
  it("waits for the missing first chapter and falls back without reordering after completion", () => {
    const places = [place("first"), place("last")];
    expect(storyRows(places, [last], true).ready).toBe(0);
    const complete = storyRows(places, [last], false);
    expect(complete.ready).toBe(2);
    expect(complete.rows.map(row => row.place.ref.id)).toEqual(["first", "last"]);
    expect(complete.rows.map(row => row.curated)).toEqual([undefined, last]);
    expect(storyRows(places, [{ ...last, placeId: "first" }], true).ready).toBe(1);
  });

  it("removes a repeated reason and merges highlights without changing their order", () => {
    const resource = { ...place("last"), highlights: ["돌담길", "  ", "산책"] };
    const text = chapterText(resource, null, last);
    expect(text.extra).toBe("돌담길.");
    expect(text.highlights).toEqual(["돌담길", "산책"]);
    expect(text.showOriginal).toBe(false);
  });

  it("only treats one explicit place count as a request", () => {
    expect(requestedPlaceCount("2박 3일, 4곳만 추천")).toBe(4);
    expect(requestedPlaceCount("2곳 또는 3곳")).toBe(0);
    expect(requestedPlaceCount("100곳")).toBe(0);
  });
});
