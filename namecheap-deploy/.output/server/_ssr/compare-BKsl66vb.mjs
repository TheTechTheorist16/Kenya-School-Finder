import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { A as Info, B as CircleCheck, a as Trophy, h as Scale, t as X } from "../_libs/lucide-react.mjs";
import { t as PremiumBadge } from "./Premium-DWPJEgWw.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
import { n as titleCase } from "./format-RvOB5-fl.mjs";
import { t as EmptyState } from "./States-C3Ig7Uzm.mjs";
import { t as PremiumGate } from "./PremiumGate-CI8X_nbf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/compare-BKsl66vb.js
var import_jsx_runtime = require_jsx_runtime();
function normalize(value) {
	return (value ?? "").trim().toLocaleLowerCase();
}
function includesCriterion(value, criterion) {
	return !criterion || normalize(value).includes(normalize(criterion));
}
/** Finds only matches confirmed by records already attached to compared schools. */
function analyzeComparedSchools(schools, combination, pathway, track) {
	if (!combination && !pathway && !track) return { status: "needs-criteria" };
	const matches = [];
	const unverified = [];
	for (const school of schools) {
		const selectedCode = typeof school.selected_combination === "string" ? school.selected_combination : school.selected_combination?.code;
		const combinationConfirmed = Boolean(combination?.code && normalize(selectedCode) === normalize(combination.code) && includesCriterion(combination.pathway, pathway) && includesCriterion(combination.track, track));
		const matchingCombinations = (school.matching_combinations ?? []).filter((item) => (!combination || normalize(item.code) === normalize(combination.code)) && includesCriterion(item.pathway, pathway) && includesCriterion(item.track, track));
		if (combinationConfirmed || matchingCombinations.length > 0) matches.push({
			school,
			combinations: matchingCombinations
		});
		else unverified.push(school);
	}
	return {
		status: "ready",
		criteria: {
			combination,
			pathway,
			track
		},
		matches,
		unverified
	};
}
function PremiumComparisonInsights({ schools, selectedCombination, pathway, track }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-8",
		"aria-labelledby": "comparison-insights-heading",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "comparison-insights-heading",
					className: "font-display text-xl font-bold",
					children: "Verified pathway matches"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumBadge, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: "Checks the school records already loaded for your comparison. It does not rank schools or infer quality."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumGate, {
					feature: "Verified pathway matches",
					description: "See which compared schools have loaded records matching your selected pathway, track or subject combination.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ComparisonInsightsContent, {
						schools,
						selectedCombination,
						pathway,
						track
					})
				})
			})
		]
	});
}
function ComparisonInsightsContent({ schools, selectedCombination, pathway, track }) {
	const analysis = analyzeComparedSchools(schools, selectedCombination, pathway, track);
	if (analysis.status === "needs-criteria") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "surface-card flex items-start gap-3 p-5",
		role: "status",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {
			className: "mt-0.5 size-5 shrink-0 text-primary",
			"aria-hidden": "true"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted-foreground",
			children: "Choose a pathway, track or subject combination to check for matching records in these schools."
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "surface-card p-5 sm:p-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-sm text-muted-foreground",
				children: [
					"Records matching ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold text-foreground",
						children: [
							analysis.criteria.combination?.code,
							analysis.criteria.pathway ? titleCase(analysis.criteria.pathway) : null,
							analysis.criteria.track ? titleCase(analysis.criteria.track) : null
						].filter(Boolean).join(" · ")
					}),
					":"
				]
			}),
			analysis.matches.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-3",
				children: analysis.matches.map(({ school, combinations }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex items-start gap-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, {
						className: "mt-0.5 size-4 shrink-0 text-success",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "font-semibold",
						children: titleCase(school.name)
					}), combinations.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block text-muted-foreground",
						children: combinations.map((item) => `${item.code}: ${item.name}`).join("; ")
					}) : null] })]
				}, school.school_id))
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-sm",
				children: "No matching record was present in the loaded comparison data."
			}),
			analysis.unverified.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-4 border-t border-border pt-3 text-xs text-muted-foreground",
				children: [
					"No matching record was confirmed in the loaded data for ",
					analysis.unverified.map((school) => titleCase(school.name)).join(", "),
					". This does not establish that those schools do not offer the pathway or combination."
				]
			}) : null
		]
	});
}
var ROWS = [
	{
		label: "County",
		get: (s) => titleCase(s.county) || "—"
	},
	{
		label: "Sub-county",
		get: (s) => titleCase(s.sub_county) || "—"
	},
	{
		label: "Cluster",
		get: (s) => s.cluster || "—"
	},
	{
		label: "Gender",
		get: (s) => titleCase(s.gender) || "—"
	},
	{
		label: "Accommodation",
		get: (s) => titleCase(s.accommodation) || "—"
	},
	{
		label: "Institution type",
		get: (s) => titleCase(s.institution_type) || "—"
	},
	{
		label: "KNEC code",
		get: (s) => s.knec_code || "—"
	},
	{
		label: "Total combinations",
		get: (s) => s.stats?.total ?? "Not available",
		numeric: true
	},
	{
		label: "STEM combinations",
		get: (s) => s.stats?.stem ?? "Not available",
		numeric: true
	},
	{
		label: "Social Sciences combinations",
		get: (s) => s.stats?.social ?? "Not available",
		numeric: true
	},
	{
		label: "Arts & Sports combinations",
		get: (s) => s.stats?.arts ?? "Not available",
		numeric: true
	}
];
function ComparePage() {
	const { compare, removeFromCompare, clearCompare, pathway, track, combination } = useSearchContext();
	if (compare.length === 0) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto w-full max-w-3xl px-4 py-16 sm:px-6 lg:px-8",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "Nothing to compare yet",
			description: "Add schools with the Compare button on any school card, then return here to see them side by side.",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scale, {
				className: "size-6",
				"aria-hidden": "true"
			}),
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				className: "h-11 rounded-xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					children: "Find schools"
				})
			})
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-7xl px-4 py-14 pb-32 sm:px-6 lg:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
						children: "Comparison"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
						className: "mt-3 font-display text-3xl font-bold sm:text-4xl",
						children: [
							"Comparing ",
							compare.length,
							" schools"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-muted-foreground",
						children: "Best value in each numeric row is marked with a trophy and highlighted."
					})
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: clearCompare,
					className: "h-11 rounded-xl",
					children: "Clear all"
				})]
			}),
			compare.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumComparisonInsights, {
				schools: compare,
				selectedCombination: combination,
				pathway,
				track
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "surface-card mt-8 overflow-x-auto",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[42rem] border-collapse text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("caption", {
							className: "sr-only",
							children: "School comparison table"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "sticky left-0 z-10 bg-card p-4 text-left align-bottom",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold uppercase tracking-widest text-muted-foreground",
								children: "Attribute"
							})
						}), compare.map((school) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							scope: "col",
							className: "min-w-[13rem] p-4 text-left align-bottom",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-start justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/schools/$schoolId",
									params: { schoolId: school.school_id },
									className: "font-display text-sm font-bold hover:text-primary",
									children: titleCase(school.name)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => removeFromCompare(school.school_id),
									"aria-label": `Remove ${titleCase(school.name)} from comparison`,
									className: "grid size-7 shrink-0 place-items-center rounded-full text-muted-foreground hover:bg-accent hover:text-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
										className: "size-4",
										"aria-hidden": "true"
									})
								})]
							})
						}, school.school_id))] }) }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: ROWS.map((row) => {
							const values = compare.map((s) => row.get(s));
							const hasCompleteNumericData = values.every((value) => typeof value === "number" && Number.isFinite(value));
							const best = row.numeric && hasCompleteNumericData ? Math.max(...values.map((value) => Number(value))) : null;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
								className: "border-t border-border",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									scope: "row",
									className: "sticky left-0 z-10 bg-card p-4 text-left font-medium text-muted-foreground",
									children: row.label
								}), compare.map((school, i) => {
									const value = values[i];
									const isBest = row.numeric && best !== null && best > 0 && Number(value) === best;
									return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: cn("p-4 font-medium", isBest && "bg-success-soft text-success"),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "inline-flex items-center gap-1.5",
											children: [value, isBest && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
												className: "size-3.5",
												"aria-hidden": "true"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "sr-only",
												children: "Best value"
											})] })]
										})
									}, school.school_id);
								})]
							}, row.label);
						}) })
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-xs text-muted-foreground sm:hidden",
				children: "Swipe the table sideways to see all schools."
			})
		]
	});
}
//#endregion
export { ComparePage as component };
