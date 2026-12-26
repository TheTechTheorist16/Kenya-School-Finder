import { CheckCircle2, Info } from "lucide-react";
import type { Combination, School } from "@/services/api";
import { PremiumBadge } from "@/components/Premium/Premium";
import { PremiumGate } from "@/components/Premium/PremiumGate";
import { analyzeComparedSchools } from "@/lib/school-comparison";
import { titleCase } from "@/lib/format";

type ComparisonInsightsProps = {
  schools: School[];
  selectedCombination: Combination | null;
  pathway: string | null;
  track: string | null;
};

export function PremiumComparisonInsights({
  schools,
  selectedCombination,
  pathway,
  track,
}: ComparisonInsightsProps) {
  return (
    <section className="mt-8" aria-labelledby="comparison-insights-heading">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="comparison-insights-heading" className="font-display text-xl font-bold">
          Verified pathway matches
        </h2>
        <PremiumBadge />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        Checks the school records already loaded for your comparison. It does not rank schools or infer quality.
      </p>
      <div className="mt-4">
        <PremiumGate
          feature="Verified pathway matches"
          description="See which compared schools have loaded records matching your selected pathway, track or subject combination."
        >
          <ComparisonInsightsContent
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

function ComparisonInsightsContent({
  schools,
  selectedCombination,
  pathway,
  track,
}: ComparisonInsightsProps) {
  const analysis = analyzeComparedSchools(schools, selectedCombination, pathway, track);

  if (analysis.status === "needs-criteria") {
    return (
      <div className="surface-card flex items-start gap-3 p-5" role="status">
        <Info className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
        <p className="text-sm text-muted-foreground">
          Choose a pathway, track or subject combination to check for matching records in these schools.
        </p>
      </div>
    );
  }

  const criteria = [
    analysis.criteria.combination?.code,
    analysis.criteria.pathway ? titleCase(analysis.criteria.pathway) : null,
    analysis.criteria.track ? titleCase(analysis.criteria.track) : null,
  ].filter(Boolean);

  return (
    <div className="surface-card p-5 sm:p-6">
      <p className="text-sm text-muted-foreground">
        Records matching <span className="font-semibold text-foreground">{criteria.join(" · ")}</span>:
      </p>
      {analysis.matches.length > 0 ? (
        <ul className="mt-3 space-y-3">
          {analysis.matches.map(({ school, combinations }) => (
            <li key={school.school_id} className="flex items-start gap-2 text-sm">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" aria-hidden="true" />
              <span>
                <span className="font-semibold">{titleCase(school.name)}</span>
                {combinations.length > 0 ? (
                  <span className="block text-muted-foreground">
                    {combinations.map((item) => `${item.code}: ${item.name}`).join("; ")}
                  </span>
                ) : null}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm">No matching record was present in the loaded comparison data.</p>
      )}
      {analysis.unverified.length > 0 ? (
        <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
          No matching record was confirmed in the loaded data for {analysis.unverified.map((school) => titleCase(school.name)).join(", ")}. This does not establish that those schools do not offer the pathway or combination.
        </p>
      ) : null}
    </div>
  );
}
