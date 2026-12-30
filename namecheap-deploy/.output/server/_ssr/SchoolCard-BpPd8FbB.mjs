import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { M as Heart, h as Scale, q as Building2, r as Users, x as MapPin } from "../_libs/lucide-react.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
import { n as titleCase } from "./format-RvOB5-fl.mjs";
import { t as SelectSchoolButton } from "./SelectSchoolButton-D3YR6dMa.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SchoolCard-BpPd8FbB.js
var import_jsx_runtime = require_jsx_runtime();
function Meta({ icon: Icon, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 text-sm text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
			className: "size-4 shrink-0",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate",
			children
		})]
	});
}
function Tag({ children, tone = "default" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: cn("rounded-full px-2.5 py-1 text-xs font-semibold", {
			default: "bg-secondary text-secondary-foreground",
			primary: "bg-primary-soft text-primary",
			success: "bg-success-soft text-success",
			warm: "bg-warm-soft text-warm"
		}[tone]),
		children
	});
}
function SchoolCard({ school }) {
	const { isFavorite, toggleFavorite, isComparing, toggleCompare } = useSearchContext();
	const favorite = isFavorite(school.school_id);
	const comparing = isComparing(school.school_id);
	const selectedCombination = typeof school.selected_combination === "string" ? school.selected_combination : school.selected_combination?.code ?? null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "surface-card flex h-full flex-col gap-4 p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-base font-bold leading-snug",
					children: titleCase(school.name)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => toggleFavorite(school),
					"aria-pressed": favorite,
					"aria-label": favorite ? `Remove ${titleCase(school.name)} from favorites` : `Save ${titleCase(school.name)} to favorites`,
					className: cn("grid size-10 shrink-0 place-items-center rounded-xl border transition-colors", favorite ? "border-destructive/40 bg-destructive/10 text-destructive" : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"),
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
						className: cn("size-4", favorite && "fill-current"),
						"aria-hidden": "true"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-1.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Meta, {
						icon: MapPin,
						children: [titleCase(school.county), school.sub_county ? ` · ${titleCase(school.sub_county)}` : ""]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Meta, {
						icon: Users,
						children: [
							titleCase(school.gender) || "Not stated",
							" · ",
							titleCase(school.accommodation) || "Not stated"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Meta, {
						icon: Building2,
						children: [titleCase(school.institution_type) || "Not stated", school.cluster ? ` · Cluster ${school.cluster}` : ""]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tag, {
					tone: "primary",
					children: typeof school.stats?.total === "number" ? `${school.stats.total} combinations` : "Combination count unavailable"
				}), selectedCombination && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tag, {
					tone: "success",
					children: [school.match_count ?? 0, " matching"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tag, {
					tone: "warm",
					children: ["Offers ", selectedCombination]
				})] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-auto flex flex-wrap gap-2 pt-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "h-11 flex-1 rounded-xl",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/schools/$schoolId",
							params: { schoolId: school.school_id },
							children: "View school"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: comparing ? "secondary" : "outline",
						onClick: () => toggleCompare(school),
						"aria-pressed": comparing,
						className: "h-11 rounded-xl",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scale, {
							className: "size-4",
							"aria-hidden": "true"
						}), comparing ? "In compare" : "Compare"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectSchoolButton, {
						school,
						className: "w-full"
					})
				]
			})
		]
	});
}
//#endregion
export { SchoolCard as t };
