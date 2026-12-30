import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { J as Briefcase, R as Compass, l as Sparkles, p as Search, t as X } from "../_libs/lucide-react.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
import { n as titleCase } from "./format-RvOB5-fl.mjs";
import { t as pathwayLabel } from "./pathways-DBMzZpOk.mjs";
import { n as api, r as apiErrorMessage, t as Skeleton } from "./skeleton-CqZWWrK7.mjs";
import { i as recommendCareers, n as CAREER_SKILLS, o as resolveCareers, r as matchesQuery, t as CAREER_INTERESTS } from "./careers-BZRFhyg9.mjs";
import { n as ErrorState, t as EmptyState } from "./States-C3Ig7Uzm.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as Label, t as Input } from "./label-CwWTNQoo.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-DxHg2FK2.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/careers.index-B6_EBepS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ALL = "__all__";
function CareersPage() {
	const { pathway, track, combination } = useSearchContext();
	const [query, setQuery] = (0, import_react.useState)("");
	const [category, setCategory] = (0, import_react.useState)(null);
	const [pathwayFilter, setPathwayFilter] = (0, import_react.useState)(null);
	const [interests, setInterests] = (0, import_react.useState)([]);
	const [skills, setSkills] = (0, import_react.useState)([]);
	const [showMatches, setShowMatches] = (0, import_react.useState)(false);
	const careersQuery = useQuery({
		queryKey: ["careers"],
		queryFn: api.getCareers,
		staleTime: 1800 * 1e3
	});
	const careers = (0, import_react.useMemo)(() => resolveCareers(careersQuery.data), [careersQuery.data]);
	const categories = (0, import_react.useMemo)(() => Array.from(new Set(careers.map((c) => c.category).filter(Boolean))).sort(), [careers]);
	const pathways = (0, import_react.useMemo)(() => Array.from(new Set(careers.map((c) => c.pathway).filter(Boolean))).sort(), [careers]);
	const filtered = (0, import_react.useMemo)(() => careers.filter((c) => matchesQuery(c, query) && (!category || c.category === category) && (!pathwayFilter || c.pathway === pathwayFilter)), [
		careers,
		query,
		category,
		pathwayFilter
	]);
	const recommendations = (0, import_react.useMemo)(() => recommendCareers(careers, {
		pathway,
		track,
		combinationName: combination?.name ?? null,
		interests,
		skills
	}).slice(0, 9), [
		careers,
		pathway,
		track,
		combination,
		interests,
		skills
	]);
	const toggle = (list, set, value) => set(list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
	const hasFilters = Boolean(query || category || pathwayFilter);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
				children: "Career Explorer"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl font-bold sm:text-4xl",
				children: "Explore careers behind every pathway"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-2xl text-muted-foreground",
				children: "Browse careers linked to the senior school pathways, see what they involve, and check which ones connect to the subjects you chose. This is guidance only — it does not confirm eligibility for any course or job."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "surface-card mt-8 p-5 sm:p-6",
				"aria-labelledby": "find-careers",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-start gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, {
								className: "size-5",
								"aria-hidden": "true"
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "find-careers",
							className: "font-display text-xl font-bold",
							children: "Find careers for me"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: "We use the pathway, track and subject combination you already chose — nothing here changes your school selection."
						})] })]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								label: "Pathway",
								value: pathway ? pathwayLabel(pathway) : "Not chosen yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								label: "Track",
								value: track ? titleCase(track) : "Not chosen yet"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Chip, {
								label: "Combination",
								value: combination?.name ?? "Not chosen yet"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 grid gap-5 md:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TagPicker, {
							title: "Interests",
							options: [...CAREER_INTERESTS],
							selected: interests,
							onToggle: (v) => toggle(interests, setInterests, v)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TagPicker, {
							title: "Skills you enjoy using",
							options: [...CAREER_SKILLS],
							selected: skills,
							onToggle: (v) => toggle(skills, setSkills, v)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 flex flex-wrap items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							className: "h-11 rounded-xl px-6",
							onClick: () => setShowMatches(true),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Find careers for me"]
						}), showMatches && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "ghost",
							className: "h-11",
							onClick: () => {
								setShowMatches(false);
								setInterests([]);
								setSkills([]);
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Clear"]
						})]
					}),
					showMatches && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-6",
						children: recommendations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							title: "No suggestions yet",
							description: "Pick a pathway in the wizard, or choose a few interests and skills above, and we'll suggest careers to look at.",
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, {
								className: "size-6",
								"aria-hidden": "true"
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mb-4 text-sm text-muted-foreground",
							role: "status",
							children: [
								recommendations.length,
								" career",
								recommendations.length === 1 ? "" : "s",
								" worth exploring — guidance only."
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3",
							children: recommendations.map((rec) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CareerCard, {
								career: rec.career,
								reasons: rec.reasons
							}, rec.career.id))
						})] })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-12",
				"aria-labelledby": "browse-careers",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "browse-careers",
						className: "font-display text-2xl font-bold",
						children: "Browse all careers"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "surface-card mt-5 p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid gap-4 lg:grid-cols-[minmax(0,2fr)_repeat(2,minmax(0,1fr))]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
									htmlFor: "career-search",
									className: "mb-1.5 block text-sm font-medium",
									children: "Career name"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
										className: "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
										"aria-hidden": "true"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										id: "career-search",
										value: query,
										onChange: (e) => setQuery(e.target.value),
										placeholder: "e.g. nurse, engineer, lawyer",
										className: "h-11 rounded-xl pl-9"
									})]
								})] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterSelect, {
									id: "career-category",
									label: "Category",
									value: category,
									options: categories,
									onChange: setCategory
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterSelect, {
									id: "career-pathway",
									label: "Pathway",
									value: pathwayFilter,
									options: pathways,
									onChange: setPathwayFilter,
									transform: pathwayLabel
								})
							]
						}), hasFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-4",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "ghost",
								className: "h-10",
								onClick: () => {
									setQuery("");
									setCategory(null);
									setPathwayFilter(null);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
									className: "size-4",
									"aria-hidden": "true"
								}), "Clear filters"]
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-8",
						children: careersQuery.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
							message: apiErrorMessage(careersQuery.error),
							onRetry: () => careersQuery.refetch()
						}) : careersQuery.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3",
							children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-44 rounded-2xl" }, i))
						}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							title: "No careers match",
							description: "Try a different name, or clear the category and pathway filters.",
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, {
								className: "size-6",
								"aria-hidden": "true"
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mb-4 text-sm text-muted-foreground",
							role: "status",
							children: [
								filtered.length,
								" career",
								filtered.length === 1 ? "" : "s"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3",
							children: filtered.map((career) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CareerCard, { career }, career.id))
						})] })
					})
				]
			})
		]
	});
}
function Chip({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "inline-flex items-center gap-1.5 rounded-full border border-border bg-secondary/50 px-3 py-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-semibold uppercase tracking-wide text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-medium text-foreground",
			children: value
		})]
	});
}
function TagPicker({ title, options, selected, onToggle }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
		className: "mb-2 text-sm font-medium",
		children: title
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-2",
		children: options.map((option) => {
			const active = selected.includes(option);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				"aria-pressed": active,
				onClick: () => onToggle(option),
				className: cn("rounded-full border px-3 py-1.5 text-xs font-medium transition-colors", active ? "border-primary bg-primary-soft text-primary" : "border-border text-muted-foreground hover:bg-accent hover:text-foreground"),
				children: option
			}, option);
		})
	})] });
}
function CareerCard({ career, reasons }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/careers/$careerId",
		params: { careerId: String(career.id) },
		className: "surface-card group flex h-full flex-col p-5 transition-shadow hover:shadow-[var(--shadow-glow)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-lg font-bold leading-tight group-hover:text-primary",
					children: career.name
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid size-9 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, {
						className: "size-4",
						"aria-hidden": "true"
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground",
						children: titleCase(career.category)
					}),
					career.pathway && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-primary-soft px-2.5 py-1 text-primary",
						children: pathwayLabel(career.pathway)
					}),
					career.track && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-success-soft px-2.5 py-1 text-success",
						children: titleCase(career.track)
					})
				]
			}),
			career.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 line-clamp-2 text-sm text-muted-foreground",
				children: career.description
			}),
			reasons && reasons.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "mt-3 space-y-1 border-t border-border/70 pt-3 text-xs text-muted-foreground",
				children: reasons.slice(0, 2).map((reason) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "flex gap-1.5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
						className: "mt-0.5 size-3 shrink-0 text-primary",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: reason })]
				}, reason))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-4 text-sm font-semibold text-primary",
				children: "View career details →"
			})
		]
	});
}
function FilterSelect({ id, label, value, options, onChange, transform = titleCase }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		htmlFor: id,
		className: "mb-1.5 block text-sm font-medium",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
		value: value ?? ALL,
		onValueChange: (v) => onChange(v === ALL ? null : v),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
			id,
			className: "h-11 w-full rounded-xl",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, { placeholder: `Any ${label.toLowerCase()}` })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, {
			className: "max-h-72",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
				value: ALL,
				children: ["Any ", label.toLowerCase()]
			}), options.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
				value: option,
				children: transform(option)
			}, option))]
		})]
	})] });
}
//#endregion
export { CareerCard, CareersPage as component };
