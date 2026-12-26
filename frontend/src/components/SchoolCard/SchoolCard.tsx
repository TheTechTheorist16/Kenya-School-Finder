import { Link } from "@tanstack/react-router";
import { Building2, Heart, MapPin, Scale, Users } from "lucide-react";
import type { School } from "@/services/api";
import { useSearchContext } from "@/context/SearchContext";
import { titleCase } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { SelectSchoolButton } from "@/components/SelectSchoolButton/SelectSchoolButton";

export function Meta({ icon: Icon, children }: { icon: typeof MapPin; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      <span className="truncate">{children}</span>
    </span>
  );
}

export function Tag({ children, tone = "default" }: { children: React.ReactNode; tone?: "default" | "primary" | "success" | "warm" }) {
  const tones = {
    default: "bg-secondary text-secondary-foreground",
    primary: "bg-primary-soft text-primary",
    success: "bg-success-soft text-success",
    warm: "bg-warm-soft text-warm",
  } as const;
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", tones[tone])}>{children}</span>
  );
}

export function SchoolCard({ school }: { school: School }) {
  const { isFavorite, toggleFavorite, isComparing, toggleCompare } = useSearchContext();
  const favorite = isFavorite(school.school_id);
  const comparing = isComparing(school.school_id);
  const selectedCombination =
    typeof school.selected_combination === "string"
      ? school.selected_combination
      : (school.selected_combination?.code ?? null);

  return (
    <article
      className="surface-card flex h-full flex-col gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]"
    >

      <div className="flex items-start justify-between gap-3">
        <h3 className="font-display text-base font-bold leading-snug">{titleCase(school.name)}</h3>
        <button
          type="button"
          onClick={() => toggleFavorite(school)}
          aria-pressed={favorite}
          aria-label={
            favorite ? `Remove ${titleCase(school.name)} from favorites` : `Save ${titleCase(school.name)} to favorites`
          }
          className={cn(
            "grid size-10 shrink-0 place-items-center rounded-xl border transition-colors",
            favorite
              ? "border-destructive/40 bg-destructive/10 text-destructive"
              : "border-border text-muted-foreground hover:bg-accent hover:text-foreground",
          )}
        >
          <Heart className={cn("size-4", favorite && "fill-current")} aria-hidden="true" />
        </button>
      </div>

      <div className="grid gap-1.5">
        <Meta icon={MapPin}>
          {titleCase(school.county)}
          {school.sub_county ? ` · ${titleCase(school.sub_county)}` : ""}
        </Meta>
        <Meta icon={Users}>
          {titleCase(school.gender) || "Not stated"} · {titleCase(school.accommodation) || "Not stated"}
        </Meta>
        <Meta icon={Building2}>
          {titleCase(school.institution_type) || "Not stated"}
          {school.cluster ? ` · Cluster ${school.cluster}` : ""}
        </Meta>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <Tag tone="primary">
          {typeof school.stats?.total === "number"
            ? `${school.stats.total} combinations`
            : "Combination count unavailable"}
        </Tag>
        {selectedCombination && (
          <>
            <Tag tone="success">{school.match_count ?? 0} matching</Tag>
            <Tag tone="warm">Offers {selectedCombination}</Tag>
          </>
        )}
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-1">
        <Button asChild className="h-11 flex-1 rounded-xl">
          <Link to="/schools/$schoolId" params={{ schoolId: school.school_id }}>
            View school
          </Link>
        </Button>
        <Button
          variant={comparing ? "secondary" : "outline"}
          onClick={() => toggleCompare(school)}
          aria-pressed={comparing}
          className="h-11 rounded-xl"
        >
          <Scale className="size-4" aria-hidden="true" />
          {comparing ? "In compare" : "Compare"}
        </Button>
        <SelectSchoolButton school={school} className="w-full" />
      </div>
    </article>
  );
}
