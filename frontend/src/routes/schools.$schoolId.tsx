import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Building2, Hash, Heart, MapPin, Scale, Search, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { api, apiErrorMessage } from "@/services/api";
import { useSearchContext } from "@/context/SearchContext";
import { splitSubjects, titleCase } from "@/lib/format";
import { pathwayLabel } from "@/lib/pathways";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/States";
import { SelectSchoolButton } from "@/components/SelectSchoolButton/SelectSchoolButton";
import { AdvancedInsights } from "@/components/Premium/AdvancedInsights";

export const Route = createFileRoute("/schools/$schoolId")({
  head: () => ({
    meta: [
      { title: "School profile — Kenya School Finder" },
      {
        name: "description",
        content:
          "Full profile for a Kenyan secondary school: location, cluster, accommodation and every subject combination offered.",
      },
      { property: "og:title", content: "School profile — Kenya School Finder" },
      {
        property: "og:description",
        content: "Location, cluster and all subject combinations offered by this Kenyan school.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SchoolDetailsPage,
  errorComponent: ({ error }) => (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <ErrorState
        message={error instanceof Error ? error.message : "Something went wrong while loading this school."}
      />
    </div>
  ),
  notFoundComponent: () => (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <EmptyState title="School not found" description="We couldn't find that school in our records." />
    </div>
  ),
});

const PAGE_SIZE = 30;

function SchoolDetailsPage() {
  const { schoolId } = Route.useParams();
  const router = useRouter();
  const { isFavorite, toggleFavorite, isComparing, toggleCompare, isSelected, markSchoolExplored } =
    useSearchContext();
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const schoolQuery = useQuery({
    queryKey: ["school", schoolId],
    queryFn: () => api.getSchool(schoolId),
  });

  // School Journey: viewing a full profile counts as exploring that school.
  const loadedSchoolId = schoolQuery.data ? schoolId : null;
  useEffect(() => {
    if (loadedSchoolId) markSchoolExplored(loadedSchoolId);
  }, [loadedSchoolId, markSchoolExplored]);

  const school = schoolQuery.data;

  const combinations = useMemo(() => {
    const list = school?.combinations ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.name.toLowerCase().includes(q) ||
        (c.pathway ?? "").toLowerCase().includes(q),
    );
  }, [school, query]);

  if (schoolQuery.isError) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorState message={apiErrorMessage(schoolQuery.error)} onRetry={() => schoolQuery.refetch()} />
      </div>
    );
  }

  if (schoolQuery.isPending || !school) {
    return (
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="mt-4 h-5 w-96" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="mt-8 h-72 rounded-2xl" />
      </div>
    );
  }

  const favorite = isFavorite(school.school_id);
  const comparing = isComparing(school.school_id);
  const stats = school.stats;

  return (
    <div className="pb-24">
      <div className="hero-gradient text-ink-foreground">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
          <Button
            variant="ghost"
            onClick={() => router.history.back()}
            className="mb-6 h-10 rounded-xl text-ink-foreground hover:bg-white/15 hover:text-ink-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back
          </Button>
          <h1 className="font-display text-3xl font-bold sm:text-4xl">{titleCase(school.name)}</h1>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm opacity-90">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-4" aria-hidden="true" />
              {titleCase(school.county)}
              {school.sub_county ? ` · ${titleCase(school.sub_county)}` : ""}
              {school.region ? ` · ${titleCase(school.region)} region` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-4" aria-hidden="true" />
              {titleCase(school.gender) || "Not stated"} ·{" "}
              {titleCase(school.accommodation) || "Not stated"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Building2 className="size-4" aria-hidden="true" />
              {titleCase(school.institution_type) || "Not stated"}
              {school.cluster ? ` · Cluster ${school.cluster}` : ""}
            </span>
            {school.knec_code && (
              <span className="inline-flex items-center gap-1.5">
                <Hash className="size-4" aria-hidden="true" />
                KNEC {school.knec_code}
              </span>
            )}
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <Button
              onClick={() => toggleFavorite(school)}
              aria-pressed={favorite}
              variant={favorite ? "default" : "outline"}
              className={cn(
                "h-11 rounded-xl",
                !favorite && "border-white/25 bg-white/10 text-ink-foreground hover:bg-white/20 hover:text-ink-foreground",
              )}
            >
              <Heart className={cn("size-4", favorite && "fill-current")} aria-hidden="true" />
              {favorite ? "Saved to favorites" : "Save to favorites"}
            </Button>
            <Button
              onClick={() => toggleCompare(school)}
              aria-pressed={comparing}
              variant={comparing ? "default" : "outline"}
              className={cn(
                "h-11 rounded-xl",
                !comparing && "border-white/25 bg-white/10 text-ink-foreground hover:bg-white/20 hover:text-ink-foreground",
              )}
            >
              <Scale className="size-4" aria-hidden="true" />
              {comparing ? "In comparison" : "Add to compare"}
            </Button>
            <SelectSchoolButton
              school={school}
              variantWhenUnselected="outline"
              className={cn(
                !isSelected(school.school_id) &&
                  "border-white/25 bg-white/10 text-ink-foreground hover:bg-white/20 hover:text-ink-foreground",
              )}
            />
          </div>
          <p className="mt-3 text-sm text-ink-foreground/70">
            Selected schools are saved to “My schools”, where you can reorder them and download a PDF
            report.
          </p>
        </div>
      </div>

      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <section aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="font-display text-xl font-bold">
            Combination offering
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="STEM" value={stats?.stem ?? null} tone="primary" />
            <StatCard label="Social Sciences" value={stats?.social ?? null} tone="success" />
            <StatCard label="Arts & Sports" value={stats?.arts ?? null} tone="warm" />
            <StatCard label="Total combinations" value={stats?.total ?? null} tone="default" />
          </div>
        </section>

        <section aria-labelledby="combinations-heading" className="mt-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="combinations-heading" className="font-display text-xl font-bold">
                Subject combinations offered
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                {school.combinations
                  ? `${school.combinations.length} combinations on record.`
                  : "Combination count is not available for this school."}
              </p>
            </div>
            <div className="w-full sm:max-w-xs">
              <Label htmlFor="school-combination-search" className="mb-1.5 block text-sm font-medium">
                Filter combinations
              </Label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="school-combination-search"
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setVisible(PAGE_SIZE);
                  }}
                  placeholder="Code, subject or pathway"
                  className="h-11 rounded-xl pl-9"
                />
              </div>
            </div>
          </div>

          <div className="mt-5">
            {combinations.length === 0 ? (
              <EmptyState
                title={school.combinations ? "No combinations found" : "Combination records unavailable"}
                description={
                  query
                    ? "No combinations match your filter. Try a different subject or code."
                    : school.combinations
                      ? "This school has no subject combinations recorded yet."
                      : "Subject combination data is not available in this school profile."
                }
                icon={<BookOpen className="size-6" aria-hidden="true" />}
                action={
                  query ? (
                    <Button variant="outline" onClick={() => setQuery("")}>
                      Clear filter
                    </Button>
                  ) : (
                    <Button asChild variant="outline">
                      <Link to="/">Find other schools</Link>
                    </Button>
                  )
                }
              />
            ) : (
              <>
                <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {combinations.slice(0, visible).map((c) => (
                    <li key={`${c.code}-${c.name}`} className="surface-card flex h-full flex-col gap-3 p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-ink px-2.5 py-1 font-display text-xs font-bold tracking-wider text-ink-foreground">
                          {c.code}
                        </span>
                        <span className="text-xs font-semibold text-muted-foreground">
                          {pathwayLabel(c.pathway)}
                        </span>
                      </div>
                      <ul className="flex flex-wrap gap-1.5">
                        {splitSubjects(c.name).map((s) => (
                          <li
                            key={s}
                            className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground"
                          >
                            {s}
                          </li>
                        ))}
                      </ul>
                    </li>
                  ))}
                </ul>
                {visible < combinations.length && (
                  <div className="mt-6 flex justify-center">
                    <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                      Show more ({combinations.length - visible} left)
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </section>
        <AdvancedInsights school={school} />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number | null;
  tone: "primary" | "success" | "warm" | "default";
}) {
  const tones = {
    primary: "bg-primary-soft text-primary",
    success: "bg-success-soft text-success",
    warm: "bg-warm-soft text-warm",
    default: "bg-secondary text-secondary-foreground",
  } as const;
  return (
    <div className="surface-card p-5">
      <span className={cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone])}>
        {label}
      </span>
      <p className="mt-3 font-display text-3xl font-bold">{value ?? "—"}</p>
    </div>
  );
}
