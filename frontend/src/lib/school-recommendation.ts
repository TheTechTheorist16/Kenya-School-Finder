import type { Combination, School } from "@/services/api";

export type RankedComparedSchool = {
  school: School;
  score: number;
  rank: number;
};

export type ComparedSchoolAnalysis =
  | {
      status: "ready";
      ranked: RankedComparedSchool[];
      recommended: RankedComparedSchool;
      tiedAtTop: RankedComparedSchool[];
      advantages: string[];
    }
  | { status: "incomplete"; missingSchoolNames: string[] };

type ScoredSchool = { school: School; score: number; originalIndex: number };

function finiteCount(value: number | undefined): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function offersSelectedCombination(school: School, combination: Combination | null) {
  if (!combination?.code) return false;

  const selected = school.selected_combination;
  const selectedCode = typeof selected === "string" ? selected : selected?.code;
  return (
    selectedCode === combination.code ||
    (school.matching_combinations ?? []).some((item) => item.code === combination.code)
  );
}

/**
 * Ranks only the supplied comparison list using the schools service's score.
 * It deliberately does not synthesize a replacement score when data is missing.
 */
export function analyzeComparedSchools(
  schools: School[],
  selectedCombination: Combination | null,
): ComparedSchoolAnalysis {
  const scored = schools.map((school, originalIndex) => {
    const score = school.recommendation_score;
    return {
      school,
      originalIndex,
      score: typeof score === "number" && Number.isFinite(score) ? score : null,
    };
  });
  const missingSchoolNames = scored
    .filter((entry) => entry.score === null)
    .map((entry) => entry.school.name);

  if (missingSchoolNames.length > 0 || schools.length === 0) {
    return { status: "incomplete", missingSchoolNames };
  }

  const sorted = scored
    .filter((entry): entry is ScoredSchool => entry.score !== null)
    .sort((a, b) => b.score - a.score || a.originalIndex - b.originalIndex);

  let previousScore: number | null = null;
  let rank = 0;
  const ranked = sorted.map(({ school, score }, index) => {
    if (previousScore !== score) rank = index + 1;
    previousScore = score;
    return { school, score, rank };
  });
  const recommended = ranked[0];
  if (!recommended) return { status: "incomplete", missingSchoolNames: [] };

  const tiedAtTop = ranked.filter((entry) => entry.score === recommended.score);
  const otherSchools = schools.filter((school) => school.school_id !== recommended.school.school_id);
  const advantages = [
    tiedAtTop.length > 1
      ? `Shares the highest existing schools-service recommendation score (${recommended.score}/100) with ${tiedAtTop.length - 1} other compared school${tiedAtTop.length === 2 ? "" : "s"}.`
      : `Has the highest existing schools-service recommendation score (${recommended.score}/100) among the compared schools.`,
  ];

  if (offersSelectedCombination(recommended.school, selectedCombination)) {
    advantages.push(
      `The school's returned records confirm it offers your selected subject combination (${selectedCombination?.code}).`,
    );
  }

  const matchingCount = recommended.school.match_count;
  if (
    finiteCount(matchingCount) &&
    otherSchools.length > 0 &&
    otherSchools.every((school) => finiteCount(school.match_count) && matchingCount > school.match_count)
  ) {
    advantages.push(`It has the most matching combinations in this comparison (${matchingCount}).`);
  }

  const totalCombinations = recommended.school.stats?.total;
  if (
    finiteCount(totalCombinations) &&
    otherSchools.length > 0 &&
    otherSchools.every((school) => finiteCount(school.stats?.total) && totalCombinations > school.stats.total)
  ) {
    advantages.push(`It offers the largest recorded number of combinations in this comparison (${totalCombinations}).`);
  }

  if (advantages.length === 1) {
    advantages.push(
      "No additional comparative advantage is confirmed by the available records; the remaining school details are shown in the table below.",
    );
  }

  return { status: "ready", ranked, recommended, tiedAtTop, advantages };
}