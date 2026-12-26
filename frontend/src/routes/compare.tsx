import { createFileRoute, Link } from "@tanstack/react-router";
import { Scale, Trophy, X } from "lucide-react";
import { useSearchContext } from "@/context/SearchContext";
import { EmptyState } from "@/components/common/States";
import { Button } from "@/components/ui/button";
import { titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { School } from "@/services/api";
import { PremiumComparisonInsights } from "@/components/Premium/ComparisonRecommendation";

export const Route = createFileRoute("/compare")({
  head: () => ({
    meta: [
      { title: "Compare schools — Kenya School Finder" },
      {
        name: "description",
        content:
          "Compare Kenyan secondary schools side by side on location, gender, accommodation, pathways and subject combinations.",
      },
      { property: "og:title", content: "Compare schools — Kenya School Finder" },
      { property: "og:description", content: "Side-by-side comparison of shortlisted Kenyan schools." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparePage,
});

type Row = {
  label: string;
  get: (school: School) => string | number;
  numeric?: boolean;
};

const ROWS: Row[] = [
  { label: "County", get: (s) => titleCase(s.county) || "—" },
  { label: "Sub-county", get: (s) => titleCase(s.sub_county) || "—" },
  { label: "Cluster", get: (s) => s.cluster || "—" },
  { label: "Gender", get: (s) => titleCase(s.gender) || "—" },
  { label: "Accommodation", get: (s) => titleCase(s.accommodation) || "—" },
  { label: "Institution type", get: (s) => titleCase(s.institution_type) || "—" },
  { label: "KNEC code", get: (s) => s.knec_code || "—" },
  { label: "Total combinations", get: (s) => s.stats?.total ?? "Not available", numeric: true },
  { label: "STEM combinations", get: (s) => s.stats?.stem ?? "Not available", numeric: true },
  { label: "Social Sciences combinations", get: (s) => s.stats?.social ?? "Not available", numeric: true },
  { label: "Arts & Sports combinations", get: (s) => s.stats?.arts ?? "Not available", numeric: true },
];

function ComparePage() {
  const { compare, removeFromCompare, clearCompare, pathway, track, combination } = useSearchContext();

  if (compare.length === 0) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <EmptyState
          title="Nothing to compare yet"
          description="Add schools with the Compare button on any school card, then return here to see them side by side."
          icon={<Scale className="size-6" aria-hidden="true" />}
          action={
            <Button asChild className="h-11 rounded-xl">
              <Link to="/">Find schools</Link>
            </Button>
          }
        />
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-14 pb-32 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Comparison</p>
          <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
            Comparing {compare.length} schools
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Best value in each numeric row is marked with a trophy and highlighted.
          </p>
        </div>
        <Button variant="outline" onClick={clearCompare} className="h-11 rounded-xl">
          Clear all
        </Button>
      </div>

      {compare.length > 1 && (
        <PremiumComparisonInsights
          schools={compare}
          selectedCombination={combination}
          pathway={pathway}
          track={track}
        />
      )}

      <div className="surface-card mt-8 overflow-x-auto">
        <table className="w-full min-w-[42rem] border-collapse text-sm">
          <caption className="sr-only">School comparison table</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-card p-4 text-left align-bottom">
                <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Attribute
                </span>
              </th>
              {compare.map((school) => (
                <th key={school.school_id} scope="col" className="min-w-[13rem] p-4 text-left align-bottom">
                  <div className="flex items-start justify-between gap-2">
                    <Link
                      to="/schools/$schoolId"
                      params={{ schoolId: school.school_id }}
                      className="font-display text-sm font-bold hover:text-primary"
                    >
                      {titleCase(school.name)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => removeFromCompare(school.school_id)}
                      aria-label={`Remove ${titleCase(school.name)} from comparison`}
                      className="grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground"
                    >
                      <X className="size-4" aria-hidden="true" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ROWS.map((row) => {
              const values = compare.map((s) => row.get(s));
              const hasCompleteNumericData = values.every(
                (value) => typeof value === "number" && Number.isFinite(value),
              );
              const best = row.numeric && hasCompleteNumericData
                ? Math.max(...values.map((value) => Number(value)))
                : null;
              return (
                <tr key={row.label} className="border-t border-border">
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-card p-4 text-left font-medium text-muted-foreground"
                  >
                    {row.label}
                  </th>
                  {compare.map((school, i) => {
                    const value = values[i];
                    const isBest =
                      row.numeric && best !== null && best > 0 && Number(value) === best;
                    return (
                      <td
                        key={school.school_id}
                        className={cn("p-4 font-medium", isBest && "bg-success-soft text-success")}
                      >
                        <span className="inline-flex items-center gap-1.5">
                          {value}
                          {isBest && (
                            <>
                              <Trophy className="size-3.5" aria-hidden="true" />
                              <span className="sr-only">Best value</span>
                            </>
                          )}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted-foreground sm:hidden">Swipe the table sideways to see all schools.</p>
    </div>
  );
}
