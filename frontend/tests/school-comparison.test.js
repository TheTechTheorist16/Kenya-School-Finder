import { describe, expect, it } from "bun:test";
import { analyzeComparedSchools } from "../src/lib/school-comparison.ts";

const combination = {
  code: "ST1004",
  name: "Mathematics, Physics",
  pathway: "STEM",
  track: "Pure Sciences",
};

const school = (school_id, name, extra = {}) => ({ school_id, name, ...extra });

describe("analyzeComparedSchools", () => {
  it("confirms an exact combination from loaded school records without using scores", () => {
    const result = analyzeComparedSchools(
      [
        school("a", "Verified School", {
          matching_combinations: [combination],
          recommendation_score: 0,
        }),
        school("b", "Unverified School", { recommendation_score: 100 }),
      ],
      combination,
      "STEM",
      "Pure Sciences",
    );

    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;
    expect(result.matches.map(({ school: item }) => item.school_id)).toEqual(["a"]);
    expect(result.unverified.map((item) => item.school_id)).toEqual(["b"]);
  });

  it("checks pathway and track only against returned combination records", () => {
    const result = analyzeComparedSchools(
      [school("a", "STEM School", { matching_combinations: [combination] })],
      null,
      "stem",
      "pure sciences",
    );

    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;
    expect(result.matches).toHaveLength(1);
    expect(result.matches[0]?.combinations[0]?.code).toBe("ST1004");
  });

  it("asks for a pathway criterion instead of recommending from school scores", () => {
    expect(analyzeComparedSchools([school("a", "School", { recommendation_score: 100 })], null, null, null)).toEqual({
      status: "needs-criteria",
    });
  });
});
