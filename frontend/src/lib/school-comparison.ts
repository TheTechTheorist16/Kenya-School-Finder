import type { Combination, School } from "@/services/api";

export type ComparedSchoolEvidence = {
  school: School;
  combinations: Combination[];
};

export type ComparedSchoolsAnalysis =
  | { status: "needs-criteria" }
  | {
      status: "ready";
      criteria: { combination: Combination | null; pathway: string | null; track: string | null };
      matches: ComparedSchoolEvidence[];
      unverified: School[];
    };

function normalize(value: string | null | undefined) {
  return (value ?? "").trim().toLocaleLowerCase();
}

function includesCriterion(value: string | null | undefined, criterion: string | null) {
  return !criterion || normalize(value).includes(normalize(criterion));
}

/** Finds only matches confirmed by records already attached to compared schools. */
export function analyzeComparedSchools(
  schools: School[],
  combination: Combination | null,
  pathway: string | null,
  track: string | null,
): ComparedSchoolsAnalysis {
  if (!combination && !pathway && !track) return { status: "needs-criteria" };

  const matches: ComparedSchoolEvidence[] = [];
  const unverified: School[] = [];

  for (const school of schools) {
    const selectedCode =
      typeof school.selected_combination === "string"
        ? school.selected_combination
        : school.selected_combination?.code;
    const combinationConfirmed = Boolean(
      combination?.code &&
        normalize(selectedCode) === normalize(combination.code) &&
        includesCriterion(combination.pathway, pathway) &&
        includesCriterion(combination.track, track),
    );
    const matchingCombinations = (school.matching_combinations ?? []).filter(
      (item) =>
        (!combination || normalize(item.code) === normalize(combination.code)) &&
        includesCriterion(item.pathway, pathway) &&
        includesCriterion(item.track, track),
    );

    if (combinationConfirmed || matchingCombinations.length > 0) {
      matches.push({ school, combinations: matchingCombinations });
    } else {
      unverified.push(school);
    }
  }

  return { status: "ready", criteria: { combination, pathway, track }, matches, unverified };
}
