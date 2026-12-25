import { Link } from "@tanstack/react-router";
import { CheckCircle2, Medal, Trophy } from "lucide-react";
import type { Combination, School } from "@/services/api";
import { PremiumBadge } from "@/components/Premium/Premium";
import { PremiumGate } from "@/components/Premium/PremiumGate";
import { ScoreMeter } from "@/components/SchoolCard/SchoolCard";
import { Button } from "@/components/ui/button";
import { analyzeComparedSchools } from "@/lib/school-recommendation";
import { titleCase } from "@/lib/format";

type ComparisonRecommendationProps = {
  schools: School[];
  selectedCombination: Combination | null;
  pathway: string | null;
  track: string | null;
};

export function PremiumComparisonRecommendation({
  schools,
  selectedCombination,
  pathway,
  track,
}: ComparisonRecommendationProps) {
  return (
    <section className="mt-8" aria-labelledby="premium-recommendation-heading">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="premium-recommendation-heading" className="font-display text-xl font-bold">
          Compared-school recommendation
        </h2>
        <PremiumBadge />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Uses existing school-service recommendation scores and confirmed combination records only.
        This is not an academic-performance ranking.
      </p>
      <div className="mt-4">
        <PremiumGate
          feature="Premium school recommendation"
          description="Compare the recommendation scores and supported advantages of the schools in your comparison list."
        >
          <RecommendationContent
            schools={schools}
            selectedCombination={selectedCombination}
            pathway={pathway}
            track={track}
          />
        </PremiumGate>
      </div>
    </section>
  );
}

function RecommendationContent({
  schools,
  selectedCombination,
  pathway,
  track,
}: ComparisonRecommendationProps) {
  const analysis = analyzeComparedSchools(schools, selectedCombination);

  if (analysis.status === "incomplete") {
    return (
      <div className="surface-card border-warm/40 p-5" role="status">
        <h3 className="font-display text-lg font-bold">Recommendation unavailable</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          A fair ranking needs the existing recommendation score for every school currently being
          compared. No estimated or substitute scores are used.
        </p>
        {analysis.missingSchoolNames.length > 0 ? (
          <p className="mt-3 text-sm">
            Missing score: {analysis.missingSchoolNames.map(titleCase).join(", ")}.
          </p>
        ) : null}
        <p className="mt-2 text-xs text-muted-foreground">
          The schools service should return <code>recommendation_score</code> for each school in
          <code> /search</code> or <code>/schools/&#123;school_id&#125;</code>.
        </p>
      </div>
    );
  }

  const { recommended, ranked, tiedAtTop, advantages } = analysis;

  return (
    <div className="space-y-5">
      <article className="surface-card border-warm/40 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-warm-soft text-warm">
            <Trophy className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-warm">
              🏆 Recommended School{tiedAtTop.length > 1 ? " · tied top score" : ""}
            </p>
            <h3 className="mt-1 font-display text-xl font-bold">
              {titleCase(recommended.school.name)}
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              {tiedAtTop.length > 1
                ? `This school shares the highest backend score with ${tiedAtTop
                    .filter((entry) => entry.school.school_id !== recommended.school.school_id)
                    .map((entry) => titleCase(entry.school.name))
                    .join(", ")}. The available data does not establish a stronger choice between them.`
                : "It has the highest existing backend recommendation score among the schools you are comparing."}
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-success-soft px-2.5 py-1 text-xs font-semibold text-success">
            <Medal className="size-3.5" aria-hidden="true" />
            Rank {recommended.rank}
          </span>
        </div>

        <div className="mt-5 max-w-xl">
          <ScoreMeter score={recommended.score} label="Backend recommendation score" />
        </div>

        {(pathway || track || selectedCombination) && (
          <p className="mt-4 text-sm text-muted-foreground">
            Your selection: {[pathway && titleCase(pathway), track && titleCase(track), selectedCombination?.name]
              .filter(Boolean)
              .join(" → ")}
          </p>
        )}

        <div className="mt-5">
          <h4 className="text-sm font-semibold">Strongest supported advantages</h4>
          <ul className="mt-2 space-y-2">
            {advantages.map((advantage) => (
              <li key={advantage} className="flex items-start gap-2 text-sm text-muted-foreground">
                <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
                <span>{advantage}</span>
              </li>
            ))}
          </ul>
        </div>

        <Button asChild variant="outline" className="mt-5 h-10 rounded-xl">
          <Link to="/schools/$schoolId" params={{ schoolId: recommended.school.school_id }}>
            View recommended school
          </Link>
        </Button>
      </article>

      <section aria-labelledby="premium-ranking-heading">
        <h3 id="premium-ranking-heading" className="font-display text-base font-bold">
          Ranking of compared schools
        </h3>
        <ol className="mt-2 divide-y divide-border">
          {ranked.map((entry) => (
            <li
              key={entry.school.school_id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-secondary text-xs font-bold">
                  {entry.rank}
                </span>
                <div className="min-w-0">
                  <p className="truncate font-medium">{titleCase(entry.school.name)}</p>
                  <p className="text-xs text-muted-foreground">
                    {[entry.school.cluster, titleCase(entry.school.county)]
                      .filter(Boolean)
                      .join(" · ") || "School details as recorded"}
                  </p>
                </div>
              </div>
              <span className="font-display text-sm font-bold">{entry.score}/100</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}