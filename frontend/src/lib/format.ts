export function titleCase(value?: string | null): string {
  if (!value) return "";
  return value
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word) =>
      word
        .split("/")
        .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : part))
        .join("/"),
    )
    .join(" ");
}

export function splitSubjects(name?: string | null): string[] {
  if (!name) return [];
  return name
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export function clampScore(score?: number | null): number {
  if (typeof score !== "number" || Number.isNaN(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}
