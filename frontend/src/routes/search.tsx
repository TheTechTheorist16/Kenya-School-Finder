import { createFileRoute } from "@tanstack/react-router";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search as SearchIcon, School as SchoolIcon, X } from "lucide-react";
import { useMemo, useState } from "react";
import { api, apiErrorMessage, type School, type SearchFilters } from "@/services/api";
import { titleCase } from "@/lib/format";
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
import { SchoolCard } from "@/components/SchoolCard/SchoolCard";
import { SchoolCardSkeletonGrid } from "@/components/SchoolCardSkeleton/SchoolCardSkeleton";
import { EmptyState, ErrorState } from "@/components/common/States";
import { PremiumPromo } from "@/components/Premium/Premium";

export const Route = createFileRoute("/search")({
  head: () => ({
    meta: [
      { title: "Search schools by name, county, gender & cluster — Kenya School Finder" },
      {
        name: "description",
        content:
          "Search Kenyan secondary schools directly by school name and filter by county, gender and cluster (C1–C4).",
      },
      { property: "og:title", content: "Search schools — Kenya School Finder" },
      {
        property: "og:description",
        content: "Find Kenyan secondary schools by name, county, gender and cluster.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

const ALL = "__all__";
const CLUSTERS = ["C1", "C2", "C3", "C4", "PR"];
const PAGE_SIZE = 24;

function normalizeOptions(values?: string[]) {
  const seen = new Map<string, string>();
  (values ?? []).forEach((v) => {
    const key = v.trim().toUpperCase();
    if (key && !seen.has(key)) seen.set(key, v.trim());
  });
  return Array.from(seen.values());
}

function SearchPage() {
  const [name, setName] = useState("");
  const [submittedName, setSubmittedName] = useState("");
  const [county, setCounty] = useState<string | null>(null);
  const [gender, setGender] = useState<string | null>(null);
  const [cluster, setCluster] = useState<string | null>(null);
  const [accommodation, setAccommodation] = useState<string | null>(null);
  const [pathway, setPathway] = useState<string | null>(null);
  const [track, setTrack] = useState<string | null>(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const counties = useQuery({ queryKey: ["counties"], queryFn: api.getCounties, staleTime: Infinity });
  const genders = useQuery({ queryKey: ["genders"], queryFn: api.getGenders, staleTime: Infinity });
  const clustersQuery = useQuery({
    queryKey: ["clusters"],
    queryFn: api.getClusters,
    staleTime: Infinity,
  });
  const accommodations = useQuery({
    queryKey: ["accommodations"],
    queryFn: api.getAccommodations,
    staleTime: Infinity,
  });
  const pathways = useQuery({
    queryKey: ["pathways"],
    queryFn: api.getPathways,
    staleTime: Infinity,
  });
  const tracks = useQuery({
    queryKey: ["search-tracks", pathway],
    queryFn: () => api.getTracks(pathway ?? ""),
    enabled: Boolean(pathway),
    staleTime: Infinity,
  });

  const clusterOptions = useMemo(() => {
    const fromApi = normalizeOptions(clustersQuery.data).filter((c) => /^(?:C[1-4]|PR)$/i.test(c));
    return fromApi.length > 0 ? fromApi : CLUSTERS;
  }, [clustersQuery.data]);

  const params: SearchFilters = useMemo(
    () => ({
      school_name: submittedName.trim() || null,
      county,
      gender,
      cluster,
      accommodation,
      pathway,
      track,
    }),
    [submittedName, county, gender, cluster, accommodation, pathway, track],
  );

  const hasCriteria = Boolean(
    params.school_name || county || gender || cluster || accommodation || pathway || track,
  );

  const results = useQuery({
    queryKey: ["school-search", params],
    queryFn: () => api.searchSchools(params),
    enabled: hasCriteria,
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
  });

  const schools: School[] = useMemo(
    () => [...(results.data ?? [])].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "")),
    [results.data],
  );

  const reset = () => {
    setName("");
    setSubmittedName("");
    setCounty(null);
    setGender(null);
    setCluster(null);
    setAccommodation(null);
    setPathway(null);
    setTrack(null);
    setVisible(PAGE_SIZE);
  };

  const activeCount = [
    params.school_name,
    county,
    gender,
    cluster,
    accommodation,
    pathway,
    track,
  ].filter(Boolean).length;

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Direct search</p>
      <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Search schools</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">
        Look up a school by name, or filter by county, pathway, track, gender, accommodation and
        cluster. Combine filters to narrow the list. The pathway wizard on the homepage still works
        exactly as before.
      </p>

      <form
        className="surface-card mt-8 p-5"
        onSubmit={(e) => {
          e.preventDefault();
          setSubmittedName(name);
          setVisible(PAGE_SIZE);
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <div>
            <Label htmlFor="search-name" className="mb-1.5 block text-sm font-medium">
              School name
            </Label>
            <div className="relative">
              <SearchIcon
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="search-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Alliance, Kenya High, St Mary"
                className="h-11 rounded-xl pl-9"
              />
            </div>
          </div>

          <SearchSelect
            id="search-county"
            label="County"
            value={county}
            options={normalizeOptions(counties.data)}
            onChange={(v) => {
              setCounty(v);
              setVisible(PAGE_SIZE);
            }}
          />
          <SearchSelect
            id="search-gender"
            label="Gender"
            value={gender}
            options={normalizeOptions(genders.data)}
            onChange={(v) => {
              setGender(v);
              setVisible(PAGE_SIZE);
            }}
          />
          <SearchSelect
            id="search-cluster"
            label="Cluster"
            value={cluster}
            options={clusterOptions}
            transform={(v) => v.toUpperCase()}
            onChange={(v) => {
              setCluster(v);
              setVisible(PAGE_SIZE);
            }}
          />
          <SearchSelect
            id="search-accommodation"
            label="Accommodation"
            value={accommodation}
            options={normalizeOptions(accommodations.data)}
            onChange={(v) => {
              setAccommodation(v);
              setVisible(PAGE_SIZE);
            }}
          />
          <SearchSelect
            id="search-pathway"
            label="Pathway"
            value={pathway}
            options={normalizeOptions(pathways.data)}
            onChange={(v) => {
              setPathway(v);
              setTrack(null);
              setVisible(PAGE_SIZE);
            }}
          />
          <SearchSelect
            id="search-track"
            label="Track"
            value={track}
            options={normalizeOptions(tracks.data)}
            disabled={!pathway || tracks.isPending}
            onChange={(v) => {
              setTrack(v);
              setVisible(PAGE_SIZE);
            }}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Button type="submit" className="h-11 rounded-xl px-6">
            <SearchIcon className="size-4" aria-hidden="true" />
            Search
          </Button>
          {activeCount > 0 && (
            <Button type="button" variant="ghost" onClick={reset} className="h-11">
              <X className="size-4" aria-hidden="true" />
              Clear all
            </Button>
          )}
          {activeCount > 0 && (
            <span className="text-xs text-muted-foreground">{activeCount} filter(s) applied</span>
          )}
        </div>
      </form>

      <div className="mt-8">
        {!hasCriteria ? (
          <EmptyState
            title="Start your search"
            description="Type part of a school name or choose a county, pathway, track, gender, accommodation or cluster to find matching schools."
            icon={<SearchIcon className="size-6" aria-hidden="true" />}
          />
        ) : results.isError ? (
          <ErrorState message={apiErrorMessage(results.error)} onRetry={() => results.refetch()} />
        ) : results.isPending ? (
          <SchoolCardSkeletonGrid />
        ) : schools.length === 0 ? (
          <EmptyState
            title="No schools match"
            description="No schools match this combination of filters. Try a shorter name or clear one of the filters."
            icon={<SchoolIcon className="size-6" aria-hidden="true" />}
            action={
              <Button variant="outline" onClick={reset}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <p className="mb-4 text-sm text-muted-foreground" role="status">
              {schools.length} school{schools.length === 1 ? "" : "s"} found
            </p>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {schools.slice(0, visible).map((school) => (
                <SchoolCard key={school.school_id} school={school} />
              ))}
            </div>
            {visible < schools.length && (
              <div className="mt-8 flex justify-center">
                <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                  Show more ({schools.length - visible} left)
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      <PremiumPromo className="mt-12" />
    </div>
  );
}

function SearchSelect({
  id,
  label,
  value,
  options,
  onChange,
  disabled = false,
  transform = titleCase,
}: {
  id: string;
  label: string;
  value: string | null;
  options: string[];
  onChange: (value: string | null) => void;
  disabled?: boolean;
  transform?: (value: string) => string;
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </Label>
      <Select
        value={value ?? ALL}
        onValueChange={(v) => onChange(v === ALL ? null : v)}
        disabled={disabled}
      >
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
