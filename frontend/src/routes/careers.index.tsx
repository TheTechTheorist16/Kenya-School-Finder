import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Briefcase, Compass, Search as SearchIcon, Sparkles, X } from "lucide-react";
import { api, apiErrorMessage } from "@/services/api";
import { matchesQuery, recommendCareers, resolveCareers, type EnrichedCareer } from "@/lib/careers";
import { CAREER_INTERESTS, CAREER_SKILLS } from "@/data/career-details";
import { pathwayLabel } from "@/lib/pathways";
import { titleCase } from "@/lib/format";
import { useSearchContext } from "@/context/SearchContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState, ErrorState } from "@/components/common/States";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/careers/")({
  head: () => ({
    meta: [
      { title: "Career Explorer — Kenya School Finder" },
      {
        name: "description",
        content:
          "Explore careers linked to Kenya's senior school pathways. Search by name, filter by category or pathway, and get guidance-only career suggestions from your chosen subject combination.",
      },
      { property: "og:title", content: "Career Explorer — Kenya School Finder" },
      {
        property: "og:description",
        content:
          "Search Kenyan careers by name, category and senior school pathway, and see which ones fit your subject combination.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: CareersPage,
});

const ALL = "__all__";

function CareersPage() {
  const { pathway, track, combination } = useSearchContext();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [pathwayFilter, setPathwayFilter] = useState<string | null>(null);
  const [interests, setInterests] = useState<string[]>([]);
  const [skills, setSkills] = useState<string[]>([]);
  const [showMatches, setShowMatches] = useState(false);

  const careersQuery = useQuery({
    queryKey: ["careers"],
    queryFn: api.getCareers,
    staleTime: 30 * 60 * 1000,
  });

  const careers: EnrichedCareer[] = useMemo(
    () => resolveCareers(careersQuery.data),
    [careersQuery.data],
  );

  const categories = useMemo(
    () => Array.from(new Set(careers.map((c) => c.category).filter(Boolean))).sort(),
    [careers],
  );
  const pathways = useMemo(
    () => Array.from(new Set(careers.map((c) => c.pathway).filter(Boolean) as string[])).sort(),
    [careers],
  );

  const filtered = useMemo(
    () =>
      careers.filter(
        (c) =>
          matchesQuery(c, query) &&
          (!category || c.category === category) &&
          (!pathwayFilter || c.pathway === pathwayFilter),
      ),
    [careers, query, category, pathwayFilter],
  );

  const recommendations = useMemo(
    () =>
      recommendCareers(careers, {
        pathway,
        track,
        combinationName: combination?.name ?? null,
        interests,
        skills,
      }).slice(0, 9),
    [careers, pathway, track, combination, interests, skills],
  );

  const toggle = (list: string[], set: (v: string[]) => void, value: string) =>
    set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);

  const hasFilters = Boolean(query || category || pathwayFilter);

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Career Explorer</p>
      <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
        Explore careers behind every pathway
      </h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Browse careers linked to the senior school pathways, see what they involve, and check which
        ones connect to the subjects you chose. This is guidance only — it does not confirm
        eligibility for any course or job.
      </p>

      {/* Find careers for me */}
      <section className="surface-card mt-8 p-5 sm:p-6" aria-labelledby="find-careers">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
            <Compass className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="find-careers" className="font-display text-xl font-bold">
              Find careers for me
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              We use the pathway, track and subject combination you already chose — nothing here
              changes your school selection.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <Chip label="Pathway" value={pathway ? pathwayLabel(pathway) : "Not chosen yet"} />
          <Chip label="Track" value={track ? titleCase(track) : "Not chosen yet"} />
          <Chip label="Combination" value={combination?.name ?? "Not chosen yet"} />
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <TagPicker
            title="Interests"
            options={[...CAREER_INTERESTS]}
            selected={interests}
            onToggle={(v) => toggle(interests, setInterests, v)}
          />
          <TagPicker
            title="Skills you enjoy using"
            options={[...CAREER_SKILLS]}
            selected={skills}
            onToggle={(v) => toggle(skills, setSkills, v)}
          />
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Button className="h-11 rounded-xl px-6" onClick={() => setShowMatches(true)}>
            <Sparkles className="size-4" aria-hidden="true" />
            Find careers for me
          </Button>
          {showMatches && (
            <Button
              variant="ghost"
              className="h-11"
              onClick={() => {
                setShowMatches(false);
                setInterests([]);
                setSkills([]);
              }}
            >
              <X className="size-4" aria-hidden="true" />
              Clear
            </Button>
          )}
        </div>

        {showMatches && (
          <div className="mt-6">
            {recommendations.length === 0 ? (
              <EmptyState
                title="No suggestions yet"
                description="Pick a pathway in the wizard, or choose a few interests and skills above, and we'll suggest careers to look at."
                icon={<Compass className="size-6" aria-hidden="true" />}
              />
            ) : (
              <>
                <p className="mb-4 text-sm text-muted-foreground" role="status">
                  {recommendations.length} career{recommendations.length === 1 ? "" : "s"} worth
                  exploring — guidance only.
                </p>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {recommendations.map((rec) => (
                    <CareerCard key={rec.career.id} career={rec.career} reasons={rec.reasons} />
                  ))}
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {/* Browse all careers */}
      <section className="mt-12" aria-labelledby="browse-careers">
        <h2 id="browse-careers" className="font-display text-2xl font-bold">
          Browse all careers
        </h2>

        <div className="surface-card mt-5 p-5">
          <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]">
            <div>
              <Label htmlFor="career-search" className="mb-1.5 block text-sm font-medium">
                Career name
              </Label>
              <div className="relative">
                <SearchIcon
                  className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="career-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. nurse, engineer, lawyer"
                  className="h-11 rounded-xl pl-9"
                />
              </div>
            </div>
            <FilterSelect
              id="career-category"
              label="Category"
              value={category}
              options={categories}
              onChange={setCategory}
            />
            <FilterSelect
              id="career-pathway"
              label="Pathway"
              value={pathwayFilter}
              options={pathways}
              onChange={setPathwayFilter}
              transform={pathwayLabel}
            />
          </div>
          {hasFilters && (
            <div className="mt-4">
              <Button
                variant="ghost"
                className="h-10"
                onClick={() => {
                  setQuery("");
                  setCategory(null);
                  setPathwayFilter(null);
                }}
              >
                <X className="size-4" aria-hidden="true" />
                Clear filters
              </Button>
            </div>
          )}
        </div>

        <div className="mt-8">
          {careersQuery.isError ? (
            <ErrorState
              message={apiErrorMessage(careersQuery.error)}
              onRetry={() => careersQuery.refetch()}
            />
          ) : careersQuery.isPending ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              title="No careers match"
              description="Try a different name, or clear the category and pathway filters."
              icon={<Briefcase className="size-6" aria-hidden="true" />}
            />
          ) : (
            <>
              <p className="mb-4 text-sm text-muted-foreground" role="status">
                {filtered.length} career{filtered.length === 1 ? "" : "s"}
              </p>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {filtered.map((career) => (
                  <CareerCard key={career.id} career={career} />
                ))}
              </div>
            </>
          )}
        </div>
      </section>
    </div>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1.5">
      <span className="font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </span>
  );
}

function TagPicker({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">{title}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const active = selected.includes(option);
          return (
            <button
              key={option}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(option)}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-primary bg-primary-soft text-primary"
                  : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              {option}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
}

export function CareerCard({ career, reasons }: { career: EnrichedCareer; reasons?: string[] }) {
  return (
    <Link
      to="/careers/$careerId"
      params={{ careerId: String(career.id) }}
      className="surface-card group flex h-full flex-col p-5 transition-shadow hover:shadow-[var(--shadow-glow)]"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-lg font-bold leading-tight group-hover:text-primary">
          {career.name}
        </h3>
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
          <Briefcase className="size-4" aria-hidden="true" />
        </span>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium">
        <span className="rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground">
          {titleCase(career.category)}
        </span>
        {career.pathway && (
          <span className="rounded-full bg-primary-soft px-2.5 py-1 text-primary">
            {pathwayLabel(career.pathway)}
          </span>
        )}
        {career.track && (
          <span className="rounded-full bg-success-soft px-2.5 py-1 text-success">
            {titleCase(career.track)}
          </span>
        )}
      </div>

      {career.description && (
        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">{career.description}</p>
      )}

      {reasons && reasons.length > 0 && (
        <ul className="mt-3 space-y-1 border-t border-border/70 pt-3 text-xs text-muted-foreground">
          {reasons.slice(0, 2).map((reason) => (
            <li key={reason} className="flex gap-1.5">
              <Sparkles className="mt-0.5 size-3 shrink-0 text-primary" aria-hidden="true" />
              <span>{reason}</span>
            </li>
          ))}
        </ul>
      )}

      <span className="mt-4 text-sm font-semibold text-primary">View career details →</span>
    </Link>
  );
}

function FilterSelect({
  id,
  label,
  value,
  options,
  onChange,
  transform = titleCase,
}: {
  id: string;
  label: string;
  value: string | null;
  options: string[];
  onChange: (value: string | null) => void;
  transform?: (value: string) => string;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </Label>
      <Select value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? null : v)}>
        <SelectTrigger id={id} className="h-11 w-full rounded-xl">
          <SelectValue placeholder={`Any ${label.toLowerCase()}`} />
        </SelectTrigger>
        <SelectContent className="max-h-72">
          <SelectItem value={ALL}>Any {label.toLowerCase()}</SelectItem>
          {options.map((option) => (
            <SelectItem key={option} value={option}>
              {transform(option)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
