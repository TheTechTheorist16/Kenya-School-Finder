import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowUp,
  ChevronRight,
  Download,
  ListChecks,
  MapPin,
  Search as SearchIcon,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import {
  MAX_SELECTED_SCHOOLS,
  useSearchContext,
  type SelectedSchool,
} from "@/context/SearchContext";
import { downloadSelectionReport } from "@/lib/selection-pdf";
import { titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { EmptyState } from "@/components/common/States";
import { JourneySummary } from "@/components/Journey/Journey";
import { PremiumBadge, PremiumButton, PremiumPromo } from "@/components/Premium/Premium";

export const Route = createFileRoute("/my-schools")({
  head: () => ({
    meta: [
      { title: "My selected schools & PDF report — Kenya School Finder" },
      {
        name: "description",
        content:
          "Review the schools you've selected, reorder your list and download a PDF report of your Kenyan senior school choices.",
      },
      { property: "og:title", content: "My selected schools — Kenya School Finder" },
      {
        property: "og:description",
        content: "Review your selected schools and download a PDF report of your choices.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MySchoolsPage,
});

const CLUSTER_ORDER = ["C1", "C2", "C3", "C4"];

function useGroupedSelections(entries: SelectedSchool[]) {
  const groups = CLUSTER_ORDER.map((cluster) => ({
    cluster,
    entries: entries.filter((e) => e.school.cluster === cluster),
  })).filter((g) => g.entries.length > 0);

  const other = entries.filter((e) => !CLUSTER_ORDER.includes(e.school.cluster ?? ""));
  if (other.length > 0) {
    groups.push({ cluster: "Other", entries: other });
  }

  return groups;
}

function MySchoolsPage() {
  const {
    selectedSchools,
    unselectSchool,
    clearSelectedSchools,
    reorderSelectedSchools,
    pathway,
    track,
    combination,
    markReportDownloaded,
  } = useSearchContext();
  const [generating, setGenerating] = useState(false);

  const handleDownload = () => {
    setGenerating(true);
    try {
      downloadSelectionReport(selectedSchools, {
        pathway,
        track,
        combinationCode: combination?.code ?? null,
        combinationName: combination?.name ?? null,
      });
      markReportDownloaded();
      toast.success("Report downloaded", {
        description: "Your school selection PDF has been saved.",
      });
    } catch {
      toast.error("Couldn't generate the report", { description: "Please try again." });
    } finally {
      setGenerating(false);
    }
  };

  const groups = useGroupedSelections(selectedSchools);

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Your shortlist</p>
      <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">My selected schools</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Schools you select are kept here on this device. Selection rules for Grade 10 placement are
        still being finalised by the government, so this list is a personal shortlist — not an
        official application.
      </p>

      {selectedSchools.length === 0 ? (
        <div className="mt-10">
          <EmptyState
            title="No schools selected yet"
            description="Open a school profile or use the search page, then choose 'Select school' to build your shortlist."
            icon={<ListChecks className="size-6" aria-hidden="true" />}
            action={
              <Button asChild variant="outline">
                <Link to="/search">
                  <SearchIcon className="size-4" aria-hidden="true" />
                  Search schools
                </Link>
              </Button>
            }
          />
        </div>
      ) : (
        <>
          {(pathway || track || combination) && (
            <div className="surface-card mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                  Your selection
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {pathway && (
                    <span className="rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary">
                      {titleCase(pathway)}
                    </span>
                  )}
                  {pathway && track && (
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  )}
                  {track && (
                    <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">
                      {titleCase(track)}
                    </span>
                  )}
                  {(pathway || track) && combination && (
                    <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                  )}
                  {combination && (
                    <span className="rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success">
                      {combination.name}
                    </span>
                  )}
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                {selectedSchools.length} of {MAX_SELECTED_SCHOOLS} selected
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            {!pathway && !track && !combination && (
              <span className="text-sm text-muted-foreground">
                {selectedSchools.length} of {MAX_SELECTED_SCHOOLS} selected
              </span>
            )}
            <Button onClick={handleDownload} disabled={generating} className="h-11 rounded-xl px-5">
              <Download className="size-4" aria-hidden="true" />
              {generating ? "Preparing…" : "Download PDF report"}
            </Button>
            <PremiumButton feature="Enhanced PDF reports">Enhanced report</PremiumButton>
            <Button
              variant="ghost"
              className="h-11"
              onClick={() => {
                clearSelectedSchools();
                toast.success("Selection cleared");
              }}
            >
              <Trash2 className="size-4" aria-hidden="true" />
              Clear all
            </Button>
          </div>

          <div className="mt-10 space-y-10">
            {groups.map((group) => (
              <section key={group.cluster}>
                <div className="flex items-center gap-3">
                  <h2 className="font-display text-xl font-bold">{group.cluster}</h2>
                  <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground">
                    {group.entries.length} {group.entries.length === 1 ? "school" : "schools"}
                  </span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {group.entries.map((entry) => (
                    <SchoolCard
                      key={entry.school.school_id}
                      entry={entry}
                      onRemove={() => {
                        unselectSchool(entry.school.school_id);
                        toast.success("Removed from your schools");
                      }}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      <JourneySummary className="mt-12" />

      <PremiumPromo className="mt-12" />
    </div>
  );
}

function SchoolCard({
  entry,
  onRemove,
}: {
  entry: SelectedSchool;
  onRemove: () => void;
}) {
  const { selectedSchools, reorderSelectedSchools, markSchoolExplored } = useSearchContext();
  const [detailOpen, setDetailOpen] = useState(false);
  const openDetail = () => {
    markSchoolExplored(entry.school.school_id);
    setDetailOpen(true);
  };
  const globalIndex = selectedSchools.findIndex(
    (s) => s.school.school_id === entry.school.school_id,
  );

  return (
    <>
      <div
        className="surface-card group flex cursor-pointer flex-col gap-3 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
        onClick={openDetail}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            openDetail();
          }
        }}
        aria-label={`View details for ${titleCase(entry.school.name)}`}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 className="font-display text-base font-bold leading-snug">
            {titleCase(entry.school.name)}
          </h3>
          <span className="shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary">
            {entry.school.cluster}
          </span>
        </div>

        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 shrink-0" aria-hidden="true" />
          <span className="truncate">
            {[titleCase(entry.school.county), titleCase(entry.school.sub_county)]
              .filter(Boolean)
              .join(" · ")}
          </span>
        </div>

        <div className="mt-auto flex items-center justify-end gap-1 border-t border-border pt-2 opacity-60 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={`Move ${titleCase(entry.school.name)} up`}
            disabled={globalIndex <= 0}
            onClick={(e) => {
              e.stopPropagation();
              reorderSelectedSchools(globalIndex, globalIndex - 1);
            }}
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8"
            aria-label={`Move ${titleCase(entry.school.name)} down`}
            disabled={globalIndex < 0 || globalIndex >= selectedSchools.length - 1}
            onClick={(e) => {
              e.stopPropagation();
              reorderSelectedSchools(globalIndex, globalIndex + 1);
            }}
          >
            <ArrowDown className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 text-destructive hover:text-destructive"
            aria-label={`Remove ${titleCase(entry.school.name)} from selection`}
            onClick={(e) => {
              e.stopPropagation();
              onRemove();
            }}
          >
            <Trash2 className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <SchoolDetailDialog entry={entry} open={detailOpen} onOpenChange={setDetailOpen} />
    </>
  );
}

function SchoolDetailDialog({
  entry,
  open,
  onOpenChange,
}: {
  entry: SelectedSchool;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { unselectSchool } = useSearchContext();
  const { school, meta } = entry;

  const detailRows = [
    { label: "County", value: titleCase(school.county) },
    { label: "Sub-county", value: titleCase(school.sub_county) },
    { label: "Gender", value: titleCase(school.gender) },
    { label: "Accommodation", value: titleCase(school.accommodation) },
    { label: "Institution type", value: titleCase(school.institution_type) },
    { label: "KNEC code", value: school.knec_code },
    { label: "Cluster", value: school.cluster },
    { label: "Disability type", value: titleCase(school.disability_type) },
  ].filter((row) => row.value);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl font-bold">
            {titleCase(school.name)}
          </DialogTitle>
          <DialogDescription>
            {school.cluster} · {" "}
            {[titleCase(school.county), titleCase(school.sub_county)].filter(Boolean).join(" · ")}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <section>
            <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Your selected pathway / track / combination
            </h3>
            <div className="mt-2 space-y-2 rounded-xl bg-secondary p-4 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Pathway</span>
                <span className="text-right font-medium">{titleCase(meta?.pathway) || "—"}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Track</span>
                <span className="text-right font-medium">{titleCase(meta?.track) || "—"}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Combination</span>
                <span className="text-right font-medium">
                  {meta?.combination_name || meta?.combination_code || "—"}
                </span>
              </div>
            </div>
          </section>

          {detailRows.length > 0 && (
            <section>
              <h3 className="text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
                School information
              </h3>
              <div className="mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2">
                {detailRows.map((row) => (
                  <div key={row.label} className="rounded-xl bg-muted p-3">
                    <p className="text-xs text-muted-foreground">{row.label}</p>
                    <p className="mt-0.5 font-medium">{row.value}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" asChild className="rounded-xl">
            <Link to="/schools/$schoolId" params={{ schoolId: school.school_id }}>
              View full profile
            </Link>
          </Button>
          <Button
            variant="destructive"
            className="rounded-xl"
            onClick={() => {
              unselectSchool(school.school_id);
              onOpenChange(false);
              toast.success("Removed from your schools");
            }}
          >
            <Trash2 className="size-4" aria-hidden="true" />
            Remove from selection
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
