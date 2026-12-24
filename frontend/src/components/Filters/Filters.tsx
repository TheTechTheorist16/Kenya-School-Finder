import { useQuery } from "@tanstack/react-query";
import { SlidersHorizontal, X } from "lucide-react";
import { api, type SearchFilters } from "@/services/api";
import { useSearchContext } from "@/context/SearchContext";
import { titleCase } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const ALL = "__all__";

/** De-duplicate API values that differ only by case/whitespace. */
function normalizeOptions(values?: string[]) {
  const seen = new Map<string, string>();
  (values ?? []).forEach((v) => {
    const key = v.trim().toUpperCase();
    if (key && !seen.has(key)) seen.set(key, v.trim());
  });
  return Array.from(seen.values());
}

export function Filters() {
  const { filters, setFilters, resetFilters } = useSearchContext();

  const counties = useQuery({ queryKey: ["counties"], queryFn: api.getCounties, staleTime: Infinity });
  const clusters = useQuery({ queryKey: ["clusters"], queryFn: api.getClusters, staleTime: Infinity });
  const genders = useQuery({ queryKey: ["genders"], queryFn: api.getGenders, staleTime: Infinity });
  const accommodations = useQuery({
    queryKey: ["accommodations"],
    queryFn: api.getAccommodations,
    staleTime: Infinity,
  });
  const institutionTypes = useQuery({
    queryKey: ["institution-types"],
    queryFn: api.getInstitutionTypes,
    staleTime: Infinity,
  });
  const subCounties = useQuery({
    queryKey: ["sub-counties", filters.county],
    queryFn: () => api.getSubCounties(filters.county as string),
    enabled: Boolean(filters.county),
    staleTime: 30 * 60 * 1000,
  });

  const activeCount = Object.values(filters).filter(Boolean).length;

  const update = (key: keyof SearchFilters, value: string) => {
    const next: SearchFilters = { ...filters, [key]: value === ALL ? null : value };
    if (key === "county") next.sub_county = null;
    setFilters(next);
  };

  return (
    <section aria-labelledby="filters-heading" className="surface-card p-5">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h3 id="filters-heading" className="flex items-center gap-2 font-display text-base font-bold">
          <SlidersHorizontal className="size-4 text-primary" aria-hidden="true" />
          Filters
          {activeCount > 0 && (
            <span className="rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary">
              {activeCount} active
            </span>
          )}
        </h3>
        {activeCount > 0 && (
          <Button variant="ghost" size="sm" onClick={resetFilters}>
            <X className="size-4" aria-hidden="true" />
            Clear
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <FilterSelect
          id="filter-county"
          label="County"
          value={filters.county}
          options={normalizeOptions(counties.data)}
          onChange={(v) => update("county", v)}
        />
        <FilterSelect
          id="filter-sub-county"
          label="Sub-county"
          value={filters.sub_county}
          options={normalizeOptions(subCounties.data)}
          onChange={(v) => update("sub_county", v)}
          disabled={!filters.county}
          hint={!filters.county ? "Select a county first" : undefined}
        />
        <FilterSelect
          id="filter-gender"
          label="Gender"
          value={filters.gender}
          options={normalizeOptions(genders.data)}
          onChange={(v) => update("gender", v)}
        />
        <FilterSelect
          id="filter-accommodation"
          label="Accommodation"
          value={filters.accommodation}
          options={normalizeOptions(accommodations.data)}
          onChange={(v) => update("accommodation", v)}
        />
        <FilterSelect
          id="filter-cluster"
          label="Cluster"
          value={filters.cluster}
          options={normalizeOptions(clusters.data)}
          onChange={(v) => update("cluster", v)}
          transform={(v) => v}
        />
        <FilterSelect
          id="filter-institution-type"
          label="Institution type"
          value={filters.institution_type}
          options={normalizeOptions(institutionTypes.data)}
          onChange={(v) => update("institution_type", v)}
        />
      </div>
    </section>
  );
}

function FilterSelect({
  id,
  label,
  value,
  options,
  onChange,
  disabled,
  hint,
  transform = titleCase,
}: {
  id: string;
  label: string;
  value?: string | null | undefined;
  options: string[];
  onChange: (value: string) => void;
  disabled?: boolean | undefined;
  hint?: string | undefined;
  transform?: ((value: string) => string) | undefined;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </Label>
      <Select value={value ?? ALL} onValueChange={onChange} disabled={disabled ?? false}>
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
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
