import { useQueries, useQuery } from "@tanstack/react-query";
import { ArrowRight, Check } from "lucide-react";
import { api, apiErrorMessage } from "@/services/api";
import { useSearchContext } from "@/context/SearchContext";
import { pathwayLabel, pathwayTheme } from "@/lib/pathways";
import { cn } from "@/lib/utils";
import { ErrorState } from "@/components/common/States";
import { Skeleton } from "@/components/ui/skeleton";

export function PathwaySelector() {
  const { pathway, selectPathway } = useSearchContext();

  const pathwaysQuery = useQuery({
    queryKey: ["pathways"],
    queryFn: api.getPathways,
    staleTime: 30 * 60 * 1000,
  });

  const pathways = pathwaysQuery.data ?? [];

  const trackQueries = useQueries({
    queries: pathways.map((p) => ({
      queryKey: ["tracks", p],
      queryFn: () => api.getTracks(p),
      staleTime: 30 * 60 * 1000,
    })),
  });

  if (pathwaysQuery.isError) {
    return (
      <ErrorState message={apiErrorMessage(pathwaysQuery.error)} onRetry={() => pathwaysQuery.refetch()} />
    );
  }

  return (
    <section aria-labelledby="pathway-heading" className="fade-up">
      <SectionHeading
        id="pathway-heading"
        eyebrow="Step 1"
        title="Choose a pathway"
        description="Senior school is organised into three pathways. Pick the one that matches the learner's strengths and career direction."
      />

      {pathwaysQuery.isLoading ? (
        <div className="grid gap-5 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-56 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-3">
          {pathways.map((p, index) => {
            const theme = pathwayTheme(p);
            const Icon = theme.icon;
            const trackCount = trackQueries[index]?.data?.length;
            const selected = pathway === p;
            return (
              <button
                key={p}
                type="button"
                onClick={() => selectPathway(p)}
                aria-pressed={selected}
                className={cn(
                  "surface-card group relative flex h-full flex-col items-start gap-4 p-6 text-left transition-all duration-300",
                  "hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]",
                  selected && cn("ring-2", theme.ring, "shadow-[var(--shadow-lift)]"),
                )}
              >
                {selected && (
                  <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-success px-2 py-1 text-[11px] font-semibold text-success-foreground">
                    <Check className="size-3" aria-hidden="true" /> Selected
                  </span>
                )}
                <span className={cn("grid size-12 place-items-center rounded-2xl", theme.iconWrap)}>
                  <Icon className="size-6" aria-hidden="true" />
                </span>
                <span>
                  <span className="block font-display text-lg font-bold">{pathwayLabel(p)}</span>
                  <span className="mt-1.5 block text-sm text-muted-foreground">{theme.description}</span>
                </span>
                <span className="mt-auto flex w-full items-center justify-between pt-2">
                  <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", theme.chip)}>
                    {trackCount === undefined ? "Loading tracks…" : `${trackCount} tracks`}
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

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  action,
}: {
  id?: string;
  eyebrow: string;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h2 id={id} className="mt-2 font-display text-2xl font-bold sm:text-3xl">
          {title}
        </h2>
        <p className="mt-2 text-sm text-muted-foreground">{description}</p>
      </div>
      {action}
    </div>
  );
}
