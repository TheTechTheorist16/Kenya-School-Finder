import { jsPDF } from "jspdf";
import type { SelectedSchool } from "@/context/SearchContext";
import { titleCase } from "@/lib/format";

export type ReportContext = {
  pathway?: string | null;
  track?: string | null;
  combinationCode?: string | null;
  combinationName?: string | null;
};

type Line = { label: string; value: string };

/** Clusters are always rendered in this fixed order. */
const CLUSTER_ORDER = ["C1", "C2", "C3", "C4"] as const;

/** Normalise raw cluster strings ("C1", "Cluster 1", " c2 ") to "C1"…"C4". */
function normalizeCluster(raw?: string | null): (typeof CLUSTER_ORDER)[number] | null {
  if (!raw) return null;
  const match = raw.toUpperCase().match(/C\s*([1-4])/);
  return match ? (`C${match[1]}` as (typeof CLUSTER_ORDER)[number]) : null;
}

/** The cluster saved with the selection wins; fall back to the school record. */
function clusterOf(entry: SelectedSchool): (typeof CLUSTER_ORDER)[number] | null {
  return normalizeCluster(entry.meta?.cluster) ?? normalizeCluster(entry.school.cluster);
}

/**
 * The student's saved selections are the source of truth for pathway/track/
 * combination. Use the most recent selection's meta, filling any gaps from the
 * current wizard context.
 */
function resolveContext(selected: SelectedSchool[], ctx: ReportContext): ReportContext {
  const latestWithMeta = [...selected]
    .sort((a, b) => b.selected_at.localeCompare(a.selected_at))
    .find((e) => e.meta && (e.meta.pathway || e.meta.track || e.meta.combination_code));
  const meta = latestWithMeta?.meta;
  return {
    pathway: meta?.pathway ?? ctx.pathway ?? null,
    track: meta?.track ?? ctx.track ?? null,
    combinationCode: meta?.combination_code ?? ctx.combinationCode ?? null,
    combinationName: meta?.combination_name ?? ctx.combinationName ?? null,
  };
}

function groupByCluster(selected: SelectedSchool[]) {
  const groups = new Map<string, SelectedSchool[]>(CLUSTER_ORDER.map((c) => [c, []]));
  const other: SelectedSchool[] = [];
  for (const entry of selected) {
    const cluster = clusterOf(entry);
    if (cluster && groups.has(cluster)) {
      groups.get(cluster)!.push(entry);
    } else {
      other.push(entry);
    }
  }
  return { groups, other };
}

/** Only include fields that actually have data — never invent values. */
function schoolLines(entry: SelectedSchool): Line[] {
  const s = entry.school;
  const meta = entry.meta;
  const combination =
    meta?.combination_code && meta.combination_name
      ? `${meta.combination_code} — ${meta.combination_name}`
      : (meta?.combination_code ?? meta?.combination_name ?? null);

  const candidates: Line[] = [
    { label: "County", value: titleCase(s.county) },
    { label: "Sub-county", value: titleCase(s.sub_county) },
    { label: "Gender", value: titleCase(s.gender) },
    { label: "Accommodation", value: titleCase(s.accommodation) },
    { label: "Institution type", value: titleCase(s.institution_type) },
    { label: "KNEC code", value: s.knec_code ?? "" },
    { label: "Selected combination", value: combination ?? "" },
  ];
  return candidates.filter((l) => l.value.trim().length > 0);
}

/**
 * Modular report builder: Pathway → Track → Combination, then one section per
 * cluster in fixed C1 → C4 order. A cluster section only appears when the
 * student has selected schools in that cluster.
 */
export function buildSelectionReport(selected: SelectedSchool[], ctx: ReportContext): jsPDF {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  let y = margin;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - margin) {
      doc.addPage();
      y = margin;
    }
  };

  // Header band
  doc.setFillColor(23, 78, 166);
  doc.rect(0, 0, pageWidth, 84, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(20);
  doc.text("Kenya School Finder", margin, 44);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);
  doc.text("School selection report", margin, 64);
  doc.setFontSize(10);
  doc.text(
    `Generated ${new Date().toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })}`,
    pageWidth - margin,
    64,
    { align: "right" },
  );
  doc.setTextColor(20, 24, 33);
  y = 116;

  // Selection context — the student's own pathway/track/combination
  const resolved = resolveContext(selected, ctx);
  const ctxLines: Line[] = [
    { label: "Pathway", value: titleCase(resolved.pathway) },
    { label: "Track", value: titleCase(resolved.track) },
    { label: "Subject combination", value: resolved.combinationCode ?? "" },
    { label: "Combination subjects", value: resolved.combinationName ?? "" },
  ].filter((l) => l.value.trim().length > 0);

  if (ctxLines.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("Your pathway selection", margin, y);
    y += 18;
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10.5);
    ctxLines.forEach((line) => {
      ensureSpace(16);
      doc.text(`${line.label}: ${line.value}`, margin, y);
      y += 15;
    });
    y += 10;
  }

  const renderSchool = (entry: SelectedSchool, index: number) => {
    const lines = schoolLines(entry);
    ensureSpace(34 + lines.length * 14);
    doc.setFillColor(241, 245, 251);
    doc.rect(margin, y - 12, pageWidth - margin * 2, 22, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11.5);
    const title = `${index + 1}. ${titleCase(entry.school.name) || "Unnamed school"}`;
    doc.text(doc.splitTextToSize(title, pageWidth - margin * 2 - 16)[0] ?? title, margin + 8, y + 3);
    y += 26;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    lines.forEach((line) => {
      ensureSpace(14);
      doc.text(`${line.label}: ${line.value}`, margin + 8, y);
      y += 14;
    });
    y += 12;
  };

  const renderSection = (heading: string, entries: SelectedSchool[]) => {
    if (entries.length === 0) return;
    ensureSpace(40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text(heading, margin, y);
    doc.setDrawColor(23, 78, 166);
    doc.setLineWidth(1.5);
    doc.line(margin, y + 6, margin + 120, y + 6);
    y += 26;
    entries.forEach(renderSchool);
  };

  // Cluster sections in fixed C1 → C4 order; only clusters with selections appear.
  const { groups, other } = groupByCluster(selected);
  CLUSTER_ORDER.forEach((cluster) => {
    const entries = groups.get(cluster) ?? [];
    renderSection(`${cluster} schools (${entries.length})`, entries);
  });
  renderSection(`Other schools (${other.length})`, other);

  // Footer note on every page
  const pages = doc.getNumberOfPages();
  for (let p = 1; p <= pages; p += 1) {
    doc.setPage(p);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(120, 127, 140);
    doc.text(
      "Kenya School Finder — informational report. Government Grade 10 selection rules are still being finalised.",
      margin,
      pageHeight - 24,
    );
    doc.text(`Page ${p} of ${pages}`, pageWidth - margin, pageHeight - 24, { align: "right" });
  }

  return doc;
}

export function downloadSelectionReport(selected: SelectedSchool[], ctx: ReportContext) {
  const doc = buildSelectionReport(selected, ctx);
  doc.save(`kenya-school-finder-selection-${new Date().toISOString().slice(0, 10)}.pdf`);
}
