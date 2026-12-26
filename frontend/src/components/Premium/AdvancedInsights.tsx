import { useMemo } from "react";
import { BarChart3, Building2, Layers, MapPin, Users } from "lucide-react";
import type { Combination, SchoolDetail } from "@/services/api";
import { splitSubjects, titleCase } from "@/lib/format";
import { pathwayLabel } from "@/lib/pathways";
import { PremiumGate } from "@/components/Premium/PremiumGate";
import { PremiumBadge } from "@/components/Premium/Premium";

/** Group a list of combinations by a field, preserving first-seen order. */
function groupBy(list: Combination[], key: (c: Combination) => string) {
  const map = new Map<string, Combination[]>();
  for (const item of list) {
    const k = key(item) || "Not stated";
    const bucket = map.get(k);
    if (bucket) bucket.push(item);
    else map.set(k, [item]);
  }
  return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
}

function Bar({ label, value, total }: { label: string; value: number | null; total: number | null }) {
  const pct = value !== null && total !== null && total > 0 ? Math.round((value / total) * 100) : null;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground">
          {value === null ? "Not available" : pct === null ? value : `${value} · ${pct}%`}
        </span>
      </div>
      {pct !== null && (
        <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  );
}

function ProfileItem({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-border p-4">
      <span className="mt-0.5 text-primary">{icon}</span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {label}
        </p>
        <p className="mt-1 font-medium">{value || "Not stated"}</p>
      </div>
    </div>
  );
}

function InsightsContent({ school }: { school: SchoolDetail }) {
  const combinations = useMemo(() => school.combinations ?? [], [school]);
  const byPathway = useMemo(() => groupBy(combinations, (c) => pathwayLabel(c.pathway)), [
    combinations,
  ]);
  const byTrack = useMemo(() => groupBy(combinations, (c) => titleCase(c.track) || "Not stated"), [
    combinations,
  ]);

  const stats = school.stats;
  const total = stats?.total ?? school.combinations?.length ?? null;
  const countPathway = (term: string) =>
    school.combinations
      ? school.combinations.filter((combination) => combination.pathway.toLowerCase().includes(term)).length
      : null;

  return (
    <div className="space-y-8">
      <section aria-labelledby="insights-pathway-heading">
        <h3
          id="insights-pathway-heading"
          className="flex items-center gap-2 font-display text-lg font-bold"
        >
          <BarChart3 className="size-4 text-primary" aria-hidden="true" />
          Pathway analysis
        </h3>
        <div className="surface-card mt-3 space-y-4 p-5">
          <Bar label="STEM" value={stats?.stem ?? countPathway("stem")} total={total} />
          <Bar label="Social Sciences" value={stats?.social ?? countPathway("social")} total={total} />
          <Bar label="Arts & Sports Science" value={stats?.arts ?? countPathway("arts")} total={total} />
          <p className="border-t border-border pt-3 text-sm text-muted-foreground">
            {total === null ? "Total combination count is not available." : `${total} combinations on record for this school.`}
          </p>
        </div>
      </section>

      <section aria-labelledby="insights-combination-heading">
        <h3
          id="insights-combination-heading"
          className="flex items-center gap-2 font-display text-lg font-bold"
        >
          <Layers className="size-4 text-primary" aria-hidden="true" />
          Subject combination analysis
        </h3>
        <div className="mt-3 grid gap-4 lg:grid-cols-2">
          <div className="surface-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Grouped by pathway
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {byPathway.map(([name, items]) => (
                <li key={name} className="flex items-center justify-between gap-3">
                  <span className="font-medium">{name}</span>
                  <span className="text-muted-foreground">{items.length}</span>
                </li>
              ))}
              {byPathway.length === 0 && (
                <li className="text-muted-foreground">No combination data available.</li>
              )}
            </ul>
          </div>
          <div className="surface-card p-5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Grouped by track
            </p>
            <ul className="mt-3 space-y-2 text-sm">
              {byTrack.map(([name, items]) => (
                <li key={name} className="flex items-center justify-between gap-3">
                  <span className="font-medium">{name}</span>
                  <span className="text-muted-foreground">{items.length}</span>
                </li>
              ))}
              {byTrack.length === 0 && (
                <li className="text-muted-foreground">No track data available.</li>
              )}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="insights-profile-heading">
        <h3
          id="insights-profile-heading"
          className="flex items-center gap-2 font-display text-lg font-bold"
        >
          <Building2 className="size-4 text-primary" aria-hidden="true" />
          School profile analysis
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <ProfileItem
            icon={<Layers className="size-4" aria-hidden="true" />}
            label="Cluster"
            value={school.cluster ?? ""}
          />
          <ProfileItem
            icon={<Building2 className="size-4" aria-hidden="true" />}
            label="Category"
            value={titleCase(school.category)}
          />
          <ProfileItem
            icon={<Users className="size-4" aria-hidden="true" />}
            label="Gender"
            value={titleCase(school.gender)}
          />
          <ProfileItem
            icon={<Building2 className="size-4" aria-hidden="true" />}
            label="Accommodation"
            value={titleCase(school.accommodation)}
          />
          <ProfileItem
            icon={<Building2 className="size-4" aria-hidden="true" />}
            label="Institution type"
            value={titleCase(school.institution_type)}
          />
          <ProfileItem
            icon={<MapPin className="size-4" aria-hidden="true" />}
            label="County · Sub-county"
            value={[titleCase(school.county), titleCase(school.sub_county)]
              .filter(Boolean)
              .join(" · ")}
          />
        </div>
      </section>

      <section aria-labelledby="insights-detail-heading">
        <h3
          id="insights-detail-heading"
          className="flex items-center gap-2 font-display text-lg font-bold"
        >
          <Layers className="size-4 text-primary" aria-hidden="true" />
          Combination-by-combination detail
        </h3>
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {combinations.map((combo) => (
            <article key={`${combo.code}-${combo.name}`} className="surface-card p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-primary-soft px-2 py-0.5 font-mono text-xs font-bold text-primary">
                  {combo.code}
                </span>
                <span className="text-xs text-muted-foreground">
                  {pathwayLabel(combo.pathway) || "Pathway not stated"}
                </span>
              </div>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {splitSubjects(combo.name).map((subject) => (
                  <li
                    key={subject}
                    className="rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground"
                  >
                    {subject}
                  </li>
                ))}
              </ul>
              <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground">
                <div>
                  <dt className="inline font-medium">Track: </dt>
                  <dd className="inline">{titleCase(combo.track) || "Not stated"}</dd>
                </div>
                <div>
                  <dt className="inline font-medium">Cluster: </dt>
                  <dd className="inline">{school.cluster || "Not stated"}</dd>
                </div>
                <div>
                  <dt className="inline font-medium">Gender: </dt>
                  <dd className="inline">{titleCase(school.gender) || "Not stated"}</dd>
                </div>
                <div>
                  <dt className="inline font-medium">Accommodation: </dt>
                  <dd className="inline">{titleCase(school.accommodation) || "Not stated"}</dd>
                </div>
              </dl>
            </article>
          ))}
          {combinations.length === 0 && (
            <p className="text-sm text-muted-foreground">
              This school has no combination records in the schools service.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

/** Premium-only deep dive on the real data already returned for this school. */
export function AdvancedInsights({ school }: { school: SchoolDetail }) {
  return (
    <section aria-labelledby="advanced-insights-heading" className="mt-12">
      <div className="flex flex-wrap items-center gap-2">
        <h2 id="advanced-insights-heading" className="font-display text-xl font-bold">
          Advanced insights
        </h2>
        <PremiumBadge />
      </div>
      <p className="mt-1 text-sm text-muted-foreground">
        A deeper breakdown of this school's combinations and profile, built only from the records
        the schools service provides.
      </p>
      <div className="mt-4">
        <PremiumGate
          feature="Advanced insights"
          description="Premium unlocks the full pathway, track and combination breakdown for this school, plus its complete profile analysis."
        >
          <InsightsContent school={school} />
        </PremiumGate>
      </div>
    </section>
  );
}
