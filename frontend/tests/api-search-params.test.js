import { describe, expect, it } from "bun:test";
import { cleanSearchParams } from "../src/services/api.ts";

describe("cleanSearchParams", () => {
  it("normalizes repeated whitespace in school-name searches", () => {
    expect(cleanSearchParams({ school_name: "  moi   girls   high  " })).toEqual({
      school_name: "moi girls high",
    });
  });

  it("removes empty filters and preserves populated filters", () => {
    expect(
      cleanSearchParams({ school_name: "", county: " Nairobi ", pathway: null, track: undefined }),
    ).toEqual({ county: " Nairobi " });
  });
});
