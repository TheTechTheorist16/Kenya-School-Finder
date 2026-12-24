import { useQueries, useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, Compass } from "lucide-react";
import { api, apiErrorMessage } from "@/services/api";
import { useSearchContext } from "@/context/SearchContext";
import { pathwayLabel, pathwayTheme } from "@/lib/pathways";
import { titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState, ErrorState } from "@/components/common/States";
import { SectionHeading } from "@/components/PathwaySelector/PathwaySelector";

export function TrackSelector() {
  const { pathway, track, selectTrack, goToStep } = useSearchContext();

  const tracksQuery = useQuery({
    queryKey: ["tracks", pathway],
    queryFn: () => api.getTracks(pathway as string),
    enabled: Boolean(pathway),
    staleTime: 30 * 60 * 1000,
  });

  const tracks = tracksQuery.data ?? [];

  const comboQueries = useQueries({
    queries: tracks.map((t) => ({
      queryKey: ["combinations", t],
      queryFn: () => api.getCombinations(t),
      staleTime: 30 * 60 * 1000,
    })),
  });

  const theme = pathwayTheme(pathway ?? "");

  return (
    <section aria-labelledby="track-heading" className="fade-up">
      <SectionHeading
        id="track-heading"
        eyebrow="Step 2"
        title={`Choose a track in ${pathwayLabel(pathway)}`}
        description="Tracks group related subject combinations. Pick the area the learner wants to specialise in."
        action={
          <Button variant="ghost" onClick={() => goToStep(1)}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to pathways
          </Button>
        }
      />

      {tracksQuery.isError ? (
        <ErrorState message={apiErrorMessage(tracksQuery.error)} onRetry={() => tracksQuery.refetch()} />
      ) : tracksQuery.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : tracks.length === 0 ? (
        <EmptyState
          title="No tracks listed"
          description="This pathway has no tracks in the current dataset. Try another pathway."
          icon={<Compass className="size-6" aria-hidden="true" />}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {tracks.map((t, index) => {
            const selected = track === t;
            const count = comboQueries[index]?.data?.length;
            const Icon = theme.icon;
            return (
              <button
                key={t}
                type="button"
                onClick={() => selectTrack(t)}
                aria-pressed={selected}
                className={cn(
                  "surface-card group flex h-full flex-col items-start gap-3 p-5 text-left transition-all duration-300",
                  "hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]",
                  selected && cn("ring-2", theme.ring),
                )}
              >
                <span className="flex w-full items-start justify-between">
                  <span className={cn("grid size-11 place-items-center rounded-2xl", theme.iconWrap)}>
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  {selected && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-success px-2 py-1 text-[11px] font-semibold text-success-foreground">
                      <Check className="size-3" aria-hidden="true" /> Selected
                    </span>
                  )}
                </span>
                <span className="font-display text-base font-bold">{titleCase(t)}</span>
                <span className="text-sm text-muted-foreground">
                  {titleCase(t)} subject combinations within the {pathwayLabel(pathway)} pathway.
                </span>
                <span className="mt-auto flex w-full items-center justify-between pt-2">
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", theme.chip)}>
                    {count === undefined ? "Loading…" : `${count} combinations`}
                  </span>
                  <ArrowRight
                    className="size-4 text-muted-foreground transition-transform group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
