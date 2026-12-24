import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, School as SchoolIcon } from "lucide-react";
import { useMemo } from "react";
import { api, apiErrorMessage, type School } from "@/services/api";
import { useSearchContext } from "@/context/SearchContext";
import { Button } from "@/components/ui/button";
import { Filters } from "@/components/Filters/Filters";
import { SchoolCard } from "@/components/SchoolCard/SchoolCard";
import { SchoolCardSkeletonGrid } from "@/components/SchoolCardSkeleton/SchoolCardSkeleton";
import { EmptyState, ErrorState } from "@/components/common/States";
import { SectionHeading } from "@/components/PathwaySelector/PathwaySelector";

export function Results() {
  const { combination, filters, goToStep, resetFilters } = useSearchContext();

  const params = useMemo(
    () => ({ ...filters, combination_code: combination?.code ?? null }),
    [filters, combination],
  );

  const schoolsQuery = useQuery({
    queryKey: ["search", params],
    queryFn: () => api.searchSchools(params),
    enabled: Boolean(combination?.code),
    staleTime: 5 * 60 * 1000,
  });

  const schools: School[] = useMemo(() => {
    const list = schoolsQuery.data ?? [];
    return [...list].sort(
      (a, b) => (b.recommendation_score ?? 0) - (a.recommendation_score ?? 0),
    );
  }, [schoolsQuery.data]);

  const [top, ...rest] = schools;

  return (
    <section aria-labelledby="results-heading" className="fade-up">
      <SectionHeading
        id="results-heading"
        eyebrow="Step 4"
        title="Schools offering your combination"
        description={
          combination
            ? `Showing schools that offer ${combination.code} — ${combination.name}. Narrow the list with the filters below.`
            : "Select a subject combination to see matching schools."
        }
        action={
          <Button variant="ghost" onClick={() => goToStep(3)}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to combinations
          </Button>
        }
      />

      <div className="mb-6">
        <Filters />
      </div>

      {schoolsQuery.isError ? (
        <ErrorState message={apiErrorMessage(schoolsQuery.error)} onRetry={() => schoolsQuery.refetch()} />
      ) : schoolsQuery.isPending ? (
        <SchoolCardSkeletonGrid />
      ) : schools.length === 0 ? (
        <EmptyState
          title="No schools found"
          description="No schools match this combination with your current filters. Try clearing a filter or widening your county selection."
          icon={<SchoolIcon className="size-6" aria-hidden="true" />}
          action={
            <Button variant="outline" onClick={resetFilters}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-muted-foreground" role="status">
            {schools.length} school{schools.length === 1 ? "" : "s"} found · ranked by recommendation
            score
          </p>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {top && <SchoolCard school={top} recommended />}
            {rest.map((school) => (
              <SchoolCard key={school.school_id} school={school} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
