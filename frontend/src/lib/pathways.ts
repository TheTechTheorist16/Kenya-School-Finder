import { Atom, Landmark, Palette, GraduationCap, type LucideIcon } from "lucide-react";

export type PathwayTheme = {
  key: string;
  label: string;
  description: string;
  icon: LucideIcon;
  /** Semantic token classes — never raw colors. */
  chip: string;
  ring: string;
  iconWrap: string;
};

const THEMES: Record<string, Omit<PathwayTheme, "key" | "label">> = {
  STEM: {
    description:
      "Sciences, mathematics, engineering and technology tracks for learners aiming at technical careers.",
    icon: Atom,
    chip: "bg-primary-soft text-primary",
    ring: "ring-primary/40",
    iconWrap: "bg-primary-soft text-primary",
  },
  "SOCIAL SCIENCES": {
    description:
      "Languages, humanities, business studies and religious education for people-centred professions.",
    icon: Landmark,
    chip: "bg-success-soft text-success",
    ring: "ring-success/40",
    iconWrap: "bg-success-soft text-success",
  },
  "ARTS & SPORTS SCIENCE": {
    description:
      "Creative arts, performing arts and sports science for talent-driven and performance careers.",
    icon: Palette,
    chip: "bg-warm-soft text-warm",
    ring: "ring-warm/40",
    iconWrap: "bg-warm-soft text-warm",
  },
};

export function pathwayTheme(pathway: string): PathwayTheme {
  const key = pathway.trim().toUpperCase();
  const theme = THEMES[key];
  return {
    key,
    label: pathway.trim(),
    description: theme?.description ?? "Senior school pathway offered under the CBC framework.",
    icon: theme?.icon ?? GraduationCap,
    chip: theme?.chip ?? "bg-secondary text-secondary-foreground",
    ring: theme?.ring ?? "ring-primary/40",
    iconWrap: theme?.iconWrap ?? "bg-secondary text-secondary-foreground",
  };
}

export function pathwayLabel(pathway?: string | null) {
  if (!pathway) return "";
  const key = pathway.trim().toUpperCase();
  if (key === "STEM") return "STEM";
  if (key === "SOCIAL SCIENCES") return "Social Sciences";
  if (key === "ARTS & SPORTS SCIENCE") return "Arts & Sports Science";
  return pathway;
}
