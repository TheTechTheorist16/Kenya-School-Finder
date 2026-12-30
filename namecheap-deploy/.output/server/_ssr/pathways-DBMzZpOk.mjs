import { P as GraduationCap, Z as Atom, k as Landmark, v as Palette } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pathways-DBMzZpOk.js
var THEMES = {
	STEM: {
		description: "Sciences, mathematics, engineering and technology tracks for learners aiming at technical careers.",
		icon: Atom,
		chip: "bg-primary-soft text-primary",
		ring: "ring-primary/40",
		iconWrap: "bg-primary-soft text-primary"
	},
	"SOCIAL SCIENCES": {
		description: "Languages, humanities, business studies and religious education for people-centred professions.",
		icon: Landmark,
		chip: "bg-success-soft text-success",
		ring: "ring-success/40",
		iconWrap: "bg-success-soft text-success"
	},
	"ARTS & SPORTS SCIENCE": {
		description: "Creative arts, performing arts and sports science for talent-driven and performance careers.",
		icon: Palette,
		chip: "bg-warm-soft text-warm",
		ring: "ring-warm/40",
		iconWrap: "bg-warm-soft text-warm"
	}
};
function pathwayTheme(pathway) {
	const key = pathway.trim().toUpperCase();
	const theme = THEMES[key];
	return {
		key,
		label: pathway.trim(),
		description: theme?.description ?? "Senior school pathway offered under the CBC framework.",
		icon: theme?.icon ?? GraduationCap,
		chip: theme?.chip ?? "bg-secondary text-secondary-foreground",
		ring: theme?.ring ?? "ring-primary/40",
		iconWrap: theme?.iconWrap ?? "bg-secondary text-secondary-foreground"
	};
}
function pathwayLabel(pathway) {
	if (!pathway) return "";
	const key = pathway.trim().toUpperCase();
	if (key === "STEM") return "STEM";
	if (key === "SOCIAL SCIENCES") return "Social Sciences";
	if (key === "ARTS & SPORTS SCIENCE") return "Arts & Sports Science";
	return pathway;
}
//#endregion
export { pathwayTheme as n, pathwayLabel as t };
