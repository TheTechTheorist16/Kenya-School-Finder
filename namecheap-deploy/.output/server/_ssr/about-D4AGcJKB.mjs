import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { O as Layers, P as GraduationCap, R as Compass, d as ShieldCheck, p as Search } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/about-D4AGcJKB.js
var import_jsx_runtime = require_jsx_runtime();
var FLOW = [
	{
		icon: Compass,
		title: "Pathway",
		body: "Senior school splits into STEM, Social Sciences and Arts & Sports Science. This is the broadest career direction."
	},
	{
		icon: Layers,
		title: "Track",
		body: "Each pathway contains tracks — for example Pure Sciences, Applied Sciences or Technical Studies within STEM."
	},
	{
		icon: GraduationCap,
		title: "Subject combination",
		body: "Tracks contain fixed subject combinations with a code such as ST1004. Learners choose a bundle, not individual subjects."
	},
	{
		icon: Search,
		title: "Schools",
		body: "We then list schools with verified records for that combination. Compare the available location, accommodation, gender and subject-combination details side by side."
	}
];
function AboutPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
				children: "About"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl font-bold sm:text-4xl",
				children: "A clearer route into senior school"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-4 text-base text-muted-foreground",
				children: "Kenya School Finder helps students and parents work out which secondary schools actually offer the subject combination a learner wants — without digging through spreadsheets or PDF lists."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "why",
				className: "mt-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "why",
					className: "font-display text-2xl font-bold",
					children: "Why it exists"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-muted-foreground",
					children: "Under the senior school system, placement depends on pathways, tracks and pre-set subject combinations. Families are often asked to choose schools before they can see which combinations each school offers. This tool flips that around: choose the learning direction first, then see the schools that support it."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "how",
				className: "mt-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "how",
					className: "font-display text-2xl font-bold",
					children: "How selection works"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "mt-5 grid gap-4 sm:grid-cols-2",
					children: FLOW.map((item, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "surface-card p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, {
									className: "size-5",
									"aria-hidden": "true"
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground",
								children: ["Step ", i + 1]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-lg font-bold",
								children: item.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-sm text-muted-foreground",
								children: item.body
							})
						]
					}, item.title))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "use",
				className: "mt-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "use",
					className: "font-display text-2xl font-bold",
					children: "How students can use it"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
					className: "mt-4 grid gap-3 text-sm text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Shortlist schools by saving favourites — they stay on your device." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Compare up to four schools side by side on cluster, gender, accommodation and offerings." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Filter by county and sub-county to find options close to home." }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: "Use the recommendation score as a guide to breadth of offerings, not a ranking of quality." })
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "surface-card mt-12 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex items-start gap-3 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, {
						className: "mt-0.5 size-5 shrink-0 text-success",
						"aria-hidden": "true"
					}), "Always confirm school details with the school or the Ministry of Education before applying."]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					className: "h-11 rounded-xl",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						children: "Start searching"
					})
				})]
			})
		]
	});
}
//#endregion
export { AboutPage as component };
