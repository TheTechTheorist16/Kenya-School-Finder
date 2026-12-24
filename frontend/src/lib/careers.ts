import type { Career } from "@/services/api";
import { careerDetail, type CareerDetail } from "@/data/career-details";
import { CAREERS_SEED } from "@/data/careers-seed";
import { splitSubjects } from "@/lib/format";

export type EnrichedCareer = Career & {
  skills: string[];
  education_level: string | null;
  work_environment: string | null;
  fun_fact: string | null;
  subjects: string[];
  interests: string[];
};

const FALLBACK: CareerDetail = { skills: [], subjects: [], interests: [] };

/** API record is the source of truth; local reference data only fills blanks. */
export function enrich(career: Career): EnrichedCareer {
  const detail = careerDetail(career.name) ?? FALLBACK;
  return {
    ...career,
    skills: detail.skills,
    education_level: career.education_level ?? detail.education_level ?? null,
    work_environment: career.work_environment ?? detail.work_environment ?? null,
    fun_fact: career.fun_fact ?? detail.fun_fact ?? null,
    subjects: detail.subjects,
    interests: detail.interests,
  };
}

export function parseAliases(aliases?: string | null): string[] {
  if (!aliases) return [];
  try {
    const parsed = JSON.parse(aliases) as unknown;
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function matchesQuery(career: EnrichedCareer, query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [
    career.name,
    career.category,
    career.pathway ?? "",
    career.track ?? "",
    career.description ?? "",
    ...career.subjects,
    ...career.skills,
    ...parseAliases(career.aliases),
  ]
    .join(" ")
    .toLowerCase();
  return haystack.includes(q);
}

export type RecommendationInput = {
  pathway?: string | null;
  track?: string | null;
  combinationName?: string | null;
  interests: string[];
  skills: string[];
};

export type Recommendation = {
  career: EnrichedCareer;
  score: number;
  reasons: string[];
};

function norm(value?: string | null) {
  return (value ?? "").trim().toLowerCase();
}

/**
 * Guidance-only scoring. Nothing here decides eligibility — it simply surfaces
 * careers that overlap with what the student already chose or enjoys.
 */
export function recommendCareers(
  careers: EnrichedCareer[],
  input: RecommendationInput,
): Recommendation[] {
  const subjects = splitSubjects(input.combinationName).map(norm);

  const results = careers.map((career) => {
    const reasons: string[] = [];
    let score = 0;

    if (input.pathway && norm(career.pathway) === norm(input.pathway)) {
      score += 30;
      reasons.push(`Sits in your selected ${career.pathway} pathway.`);
    }
    if (input.track && norm(career.track) === norm(input.track)) {
      score += 25;
      reasons.push(`Commonly follows the ${career.track} track you picked.`);
    }

    const subjectHits = career.subjects.filter((subject) =>
      subjects.some((s) => s.includes(norm(subject)) || norm(subject).includes(s)),
    );
    if (subjectHits.length > 0) {
      score += subjectHits.length * 15;
      reasons.push(`Recommended because your selected combination includes ${subjectHits.join(" and ")}.`);
    }

    const interestHits = career.interests.filter((i) => input.interests.includes(i));
    if (interestHits.length > 0) {
      score += interestHits.length * 12;
      reasons.push(`Matches your interest in ${interestHits.join(" and ").toLowerCase()}.`);
    }

    const skillHits = career.skills.filter((s) => input.skills.includes(s));
    if (skillHits.length > 0) {
      score += skillHits.length * 10;
      reasons.push(`Uses skills you enjoy: ${skillHits.join(", ").toLowerCase()}.`);
    }

    return { career, score, reasons };
  });

  return results
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || a.career.name.localeCompare(b.career.name));
}

/** API rows win; the local seed only fills in when the API returns nothing. */
export function resolveCareers(apiCareers?: Career[] | null): EnrichedCareer[] {
  const rows = apiCareers && apiCareers.length > 0 ? apiCareers : CAREERS_SEED;
  return rows.map(enrich);
}

export function resolveCareer(id: string | number, apiCareer?: Career | null): EnrichedCareer | null {
  if (apiCareer) return enrich(apiCareer);
  const seeded = CAREERS_SEED.find((c) => String(c.id) === String(id));
  return seeded ? enrich(seeded) : null;
}
