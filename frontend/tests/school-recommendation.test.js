import { describe, expect, it } from "bun:test";
import { analyzeComparedSchools } from "../src/lib/school-recommendation.ts";

const school = (school_id, name, recommendation_score, extra = {}) => ({
  school_id,
  name,
  recommendation_score,
  ...extra,
});

describe("analyzeComparedSchools", () => {
  it("ranks only the supplied compared schools using their backend scores", () => {
    const compared = [school("a", "C1 School", 63), school("b", "C2 School", 81)];
    const result = analyzeComparedSchools(compared, null);

    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;
    expect(result.recommended.school.school_id).toBe("b");
    expect(result.ranked.map((entry) => entry.school.school_id)).toEqual(["b", "a"]);
    expect(result.ranked.map((entry) => entry.score)).toEqual([81, 63]);
  });

  it("does not invent a ranking when any compared school lacks a backend score", () => {
    const result = analyzeComparedSchools(
      [school("a", "Scored School", 63), school("b", "Unscored School", undefined)],
      null,
    );

    expect(result.status).toBe("incomplete");
    if (result.status !== "incomplete") return;
    expect(result.missingSchoolNames).toEqual(["Unscored School"]);
  });

  it("only describes a selected-combination advantage when the school records confirm it", () => {
    const result = analyzeComparedSchools(
      [school("a", "Combination School", 77, { matching_combinations: [{ code: "ST1004", name: "Math, Physics", pathway: "STEM", track: "Pure Sciences" }] }), school("b", "Other School", 54)],
      { code: "ST1004", name: "Math, Physics", pathway: "STEM", track: "Pure Sciences" },
    );

    expect(result.status).toBe("ready");
    if (result.status !== "ready") return;
    expect(result.advantages.some((advantage) => advantage.includes("ST1004"))).toBe(true);
  });
});