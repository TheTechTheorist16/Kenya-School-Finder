import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookOpen, Check, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { api, apiErrorMessage, type Combination } from "@/services/api";
import { useSearchContext } from "@/context/SearchContext";
import { pathwayLabel } from "@/lib/pathways";
import { splitSubjects, titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/States";
import { SectionHeading } from "@/components/PathwaySelector/PathwaySelector";

const PAGE_SIZE = 24;

export function CombinationSelector() {
  const { track, pathway, combination, selectCombination, goToStep } = useSearchContext();
  const [query, setQuery] = useState("");
  const [visible, setVisible] = useState(PAGE_SIZE);

  const combosQuery = useQuery({
    queryKey: ["combinations", track],
    queryFn: () => api.getCombinations(track as string),
    enabled: Boolean(track),
    staleTime: 30 * 60 * 1000,
  });

  const filtered = useMemo(() => {
    const list = combosQuery.data ?? [];
    const q = query.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q),
    );
  }, [combosQuery.data, query]);

  return (
    <section aria-labelledby="combination-heading" className="fade-up">
      <SectionHeading
        id="combination-heading"
        eyebrow="Step 3"
        title="Pick a subject combination"
        description="Combinations are pre-set by KICD — choose the bundle of subjects the learner wants to study."
        action={
          <Button variant="ghost" onClick={() => goToStep(2)}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to tracks
          </Button>
        }
      />

      <div className="mb-5 max-w-md">
        <Label htmlFor="combination-search" className="mb-1.5 block text-sm font-medium">
          Search combinations
        </Label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id="combination-search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisible(PAGE_SIZE);
            }}
            placeholder="e.g. ST1004 or Chemistry"
            className="h-11 rounded-xl pl-9"
          />
        </div>
      </div>

      {combosQuery.isError ? (
        <ErrorState message={apiErrorMessage(combosQuery.error)} onRetry={() => combosQuery.refetch()} />
      ) : combosQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-44 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          title="No combinations found"
          description="No subject combinations match your search in this track. Try a different subject or clear the search."
          icon={<BookOpen className="size-6" aria-hidden="true" />}
          action={
            <Button variant="outline" onClick={() => setQuery("")}>
              Clear search
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.slice(0, visible).map((c) => (
              <CombinationCard
                key={c.code}
                combination={c}
                selected={combination?.code === c.code}
                onSelect={() => {
                  const resolvedTrack = c.track ?? track;
                  selectCombination(resolvedTrack ? { ...c, track: resolvedTrack } : c);
                }}
                pathwayName={pathwayLabel(c.pathway ?? pathway)}
                trackName={titleCase(c.track ?? track)}
              />
            ))}
          </div>
          {visible < filtered.length && (
            <div className="mt-6 flex justify-center">
              <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Show more combinations ({filtered.length - visible} left)
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

function CombinationCard({
  combination,
  selected,
  onSelect,
  pathwayName,
  trackName,
}: {
  combination: Combination;
  selected: boolean;
  onSelect: () => void;
  pathwayName: string;
  trackName: string;
}) {
  const subjects = splitSubjects(combination.name);
  return (
    <article
      className={cn(
        "surface-card flex h-full flex-col gap-3 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]",
        selected && "ring-2 ring-primary/60",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-lg bg-ink px-2.5 py-1 font-display text-xs font-bold tracking-wider text-ink-foreground">
          {combination.code}
        </span>
        {selected && (
          <span className="inline-flex items-center gap-1 rounded-full bg-success px-2 py-1 text-[11px] font-semibold text-success-foreground">
            <Check className="size-3" aria-hidden="true" /> Selected
          </span>
        )}
      </div>
      <ul className="flex flex-wrap gap-1.5">
        {subjects.map((s) => (
          <li
            key={s}
            className="rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground"
          >
            {s}
          </li>
        ))}
      </ul>
      <p className="text-xs text-muted-foreground">
        {pathwayName}
        {trackName ? ` · ${trackName}` : ""}
      </p>
      <Button
        onClick={onSelect}
        variant={selected ? "secondary" : "default"}
        className="mt-auto h-11 w-full rounded-xl"
      >
        {selected ? "Selected — find schools" : "Select combination"}
      </Button>
    </article>
  );
}
