import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { S as useRouter, b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { G as ChartColumn, M as Heart, N as Hash, O as Layers, X as BookOpen, et as ArrowLeft, h as Scale, p as Search, q as Building2, r as Users, x as MapPin } from "../_libs/lucide-react.mjs";
import { t as PremiumBadge } from "./Premium-DWPJEgWw.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
import { n as titleCase, t as splitSubjects } from "./format-RvOB5-fl.mjs";
import { t as pathwayLabel } from "./pathways-DBMzZpOk.mjs";
import { n as api, r as apiErrorMessage, t as Skeleton } from "./skeleton-CqZWWrK7.mjs";
import { n as ErrorState, t as EmptyState } from "./States-C3Ig7Uzm.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as Label, t as Input } from "./label-CwWTNQoo.mjs";
import { t as PremiumGate } from "./PremiumGate-CI8X_nbf.mjs";
import { t as SelectSchoolButton } from "./SelectSchoolButton-D3YR6dMa.mjs";
import { t as Route } from "./schools._schoolId-DO0sp2oj.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/schools._schoolId-BqU1rUnk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Group a list of combinations by a field, preserving first-seen order. */
function groupBy(list, key) {
	const map = /* @__PURE__ */ new Map();
	for (const item of list) {
		const k = key(item) || "Not stated";
		const bucket = map.get(k);
		if (bucket) bucket.push(item);
		else map.set(k, [item]);
	}
	return [...map.entries()].sort((a, b) => b[1].length - a[1].length);
}
function Bar({ label, value, total }) {
	const pct = value !== null && total !== null && total > 0 ? Math.round(value / total * 100) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-baseline justify-between gap-3 text-sm",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "font-medium",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-muted-foreground",
			children: value === null ? "Not available" : pct === null ? value : `${value} · ${pct}%`
		})]
	}), pct !== null && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mt-1.5 h-2 overflow-hidden rounded-full bg-muted",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "h-full rounded-full bg-primary",
			style: { width: `${pct}%` }
		})
	})] });
}
function ProfileItem({ icon, label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-start gap-3 rounded-xl border border-border p-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-0.5 text-primary",
			children: icon
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 font-medium",
			children: value || "Not stated"
		})] })]
	});
}
function InsightsContent({ school }) {
	const combinations = (0, import_react.useMemo)(() => school.combinations ?? [], [school]);
	const byPathway = (0, import_react.useMemo)(() => groupBy(combinations, (c) => pathwayLabel(c.pathway)), [combinations]);
	const byTrack = (0, import_react.useMemo)(() => groupBy(combinations, (c) => titleCase(c.track) || "Not stated"), [combinations]);
	const stats = school.stats;
	const total = stats?.total ?? school.combinations?.length ?? null;
	const countPathway = (term) => school.combinations ? school.combinations.filter((combination) => combination.pathway.toLowerCase().includes(term)).length : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "insights-pathway-heading",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					id: "insights-pathway-heading",
					className: "flex items-center gap-2 font-display text-lg font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, {
						className: "size-4 text-primary",
						"aria-hidden": "true"
					}), "Pathway analysis"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "surface-card mt-3 space-y-4 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							label: "STEM",
							value: stats?.stem ?? countPathway("stem"),
							total
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							label: "Social Sciences",
							value: stats?.social ?? countPathway("social"),
							total
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bar, {
							label: "Arts & Sports Science",
							value: stats?.arts ?? countPathway("arts"),
							total
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "border-t border-border pt-3 text-sm text-muted-foreground",
							children: total === null ? "Total combination count is not available." : `${total} combinations on record for this school.`
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "insights-combination-heading",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					id: "insights-combination-heading",
					className: "flex items-center gap-2 font-display text-lg font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
						className: "size-4 text-primary",
						"aria-hidden": "true"
					}), "Subject combination analysis"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid gap-4 lg:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "surface-card p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
							children: "Grouped by pathway"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-3 space-y-2 text-sm",
							children: [byPathway.map(([name, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: items.length
								})]
							}, name)), byPathway.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-muted-foreground",
								children: "No combination data available."
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "surface-card p-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-muted-foreground",
							children: "Grouped by track"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
							className: "mt-3 space-y-2 text-sm",
							children: [byTrack.map(([name, items]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-medium",
									children: name
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: items.length
								})]
							}, name)), byTrack.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
								className: "text-muted-foreground",
								children: "No track data available."
							})]
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "insights-profile-heading",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					id: "insights-profile-heading",
					className: "flex items-center gap-2 font-display text-lg font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, {
						className: "size-4 text-primary",
						"aria-hidden": "true"
					}), "School profile analysis"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileItem, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
								className: "size-4",
								"aria-hidden": "true"
							}),
							label: "Cluster",
							value: school.cluster ?? ""
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileItem, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, {
								className: "size-4",
								"aria-hidden": "true"
							}),
							label: "Category",
							value: titleCase(school.category)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileItem, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
								className: "size-4",
								"aria-hidden": "true"
							}),
							label: "Gender",
							value: titleCase(school.gender)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileItem, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, {
								className: "size-4",
								"aria-hidden": "true"
							}),
							label: "Accommodation",
							value: titleCase(school.accommodation)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileItem, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, {
								className: "size-4",
								"aria-hidden": "true"
							}),
							label: "Institution type",
							value: titleCase(school.institution_type)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProfileItem, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
								className: "size-4",
								"aria-hidden": "true"
							}),
							label: "County · Sub-county",
							value: [titleCase(school.county), titleCase(school.sub_county)].filter(Boolean).join(" · ")
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				"aria-labelledby": "insights-detail-heading",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
					id: "insights-detail-heading",
					className: "flex items-center gap-2 font-display text-lg font-bold",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Layers, {
						className: "size-4 text-primary",
						"aria-hidden": "true"
					}), "Combination-by-combination detail"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 grid gap-3 md:grid-cols-2",
					children: [combinations.map((combo) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "surface-card p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-lg bg-primary-soft px-2 py-0.5 font-mono text-xs font-bold text-primary",
									children: combo.code
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: pathwayLabel(combo.pathway) || "Pathway not stated"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "mt-3 flex flex-wrap gap-1.5",
								children: splitSubjects(combo.name).map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
									className: "rounded-full bg-secondary px-2 py-0.5 text-xs text-secondary-foreground",
									children: subject
								}, subject))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
								className: "mt-3 grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "inline font-medium",
										children: "Track: "
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "inline",
										children: titleCase(combo.track) || "Not stated"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "inline font-medium",
										children: "Cluster: "
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "inline",
										children: school.cluster || "Not stated"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "inline font-medium",
										children: "Gender: "
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "inline",
										children: titleCase(school.gender) || "Not stated"
									})] }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
										className: "inline font-medium",
										children: "Accommodation: "
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
										className: "inline",
										children: titleCase(school.accommodation) || "Not stated"
									})] })
								]
							})
						]
					}, `${combo.code}-${combo.name}`)), combinations.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "This school has no combination records in the schools service."
					})]
				})]
			})
		]
	});
}
/** Premium-only deep dive on the real data already returned for this school. */
function AdvancedInsights({ school }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "advanced-insights-heading",
		className: "mt-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id: "advanced-insights-heading",
					className: "font-display text-xl font-bold",
					children: "Advanced insights"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumBadge, {})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: "A deeper breakdown of this school's combinations and profile, built only from the records the schools service provides."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-4",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumGate, {
					feature: "Advanced insights",
					description: "Premium unlocks the full pathway, track and combination breakdown for this school, plus its complete profile analysis.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(InsightsContent, { school })
				})
			})
		]
	});
}
var PAGE_SIZE = 30;
function SchoolDetailsPage() {
	const { schoolId } = Route.useParams();
	const router = useRouter();
	const { isFavorite, toggleFavorite, isComparing, toggleCompare, isSelected, markSchoolExplored } = useSearchContext();
	const [query, setQuery] = (0, import_react.useState)("");
	const [visible, setVisible] = (0, import_react.useState)(PAGE_SIZE);
	const schoolQuery = useQuery({
		queryKey: ["school", schoolId],
		queryFn: () => api.getSchool(schoolId)
	});
	const loadedSchoolId = schoolQuery.data ? schoolId : null;
	(0, import_react.useEffect)(() => {
		if (loadedSchoolId) markSchoolExplored(loadedSchoolId);
	}, [loadedSchoolId, markSchoolExplored]);
	const school = schoolQuery.data;
	const combinations = (0, import_react.useMemo)(() => {
		const list = school?.combinations ?? [];
		const q = query.trim().toLowerCase();
		if (!q) return list;
		return list.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q) || (c.pathway ?? "").toLowerCase().includes(q));
	}, [school, query]);
	if (schoolQuery.isError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "mx-auto max-w-3xl px-4 py-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
			message: apiErrorMessage(schoolQuery.error),
			onRetry: () => schoolQuery.refetch()
		})
	});
	if (schoolQuery.isPending || !school) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-10 w-64" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "mt-4 h-5 w-96" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: Array.from({ length: 4 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28 rounded-2xl" }, i))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "mt-8 h-72 rounded-2xl" })
		]
	});
	const favorite = isFavorite(school.school_id);
	const comparing = isComparing(school.school_id);
	const stats = school.stats;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pb-24",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "hero-gradient text-ink-foreground",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						onClick: () => router.history.back(),
						className: "mb-6 h-10 rounded-xl text-ink-foreground hover:bg-white/15 hover:text-ink-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
							className: "size-4",
							"aria-hidden": "true"
						}), "Back"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl font-bold sm:text-4xl",
						children: titleCase(school.name)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm opacity-90",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
										className: "size-4",
										"aria-hidden": "true"
									}),
									titleCase(school.county),
									school.sub_county ? ` · ${titleCase(school.sub_county)}` : "",
									school.region ? ` · ${titleCase(school.region)} region` : ""
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, {
										className: "size-4",
										"aria-hidden": "true"
									}),
									titleCase(school.gender) || "Not stated",
									" ·",
									" ",
									titleCase(school.accommodation) || "Not stated"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Building2, {
										className: "size-4",
										"aria-hidden": "true"
									}),
									titleCase(school.institution_type) || "Not stated",
									school.cluster ? ` · Cluster ${school.cluster}` : ""
								]
							}),
							school.knec_code && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hash, {
										className: "size-4",
										"aria-hidden": "true"
									}),
									"KNEC ",
									school.knec_code
								]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-7 flex flex-wrap gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => toggleFavorite(school),
								"aria-pressed": favorite,
								variant: favorite ? "default" : "outline",
								className: cn("h-11 rounded-xl", !favorite && "border-white/25 bg-white/10 text-ink-foreground hover:bg-white/20 hover:text-ink-foreground"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, {
									className: cn("size-4", favorite && "fill-current"),
									"aria-hidden": "true"
								}), favorite ? "Saved to favorites" : "Save to favorites"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								onClick: () => toggleCompare(school),
								"aria-pressed": comparing,
								variant: comparing ? "default" : "outline",
								className: cn("h-11 rounded-xl", !comparing && "border-white/25 bg-white/10 text-ink-foreground hover:bg-white/20 hover:text-ink-foreground"),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scale, {
									className: "size-4",
									"aria-hidden": "true"
								}), comparing ? "In comparison" : "Add to compare"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectSchoolButton, {
								school,
								variantWhenUnselected: "outline",
								className: cn(!isSelected(school.school_id) && "border-white/25 bg-white/10 text-ink-foreground hover:bg-white/20 hover:text-ink-foreground")
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 text-sm text-ink-foreground/70",
						children: "Selected schools are saved to “My schools”, where you can reorder them and download a PDF report."
					})
				]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "stats-heading",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						id: "stats-heading",
						className: "font-display text-xl font-bold",
						children: "Combination offering"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "STEM",
								value: stats?.stem ?? null,
								tone: "primary"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Social Sciences",
								value: stats?.social ?? null,
								tone: "success"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Arts & Sports",
								value: stats?.arts ?? null,
								tone: "warm"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StatCard, {
								label: "Total combinations",
								value: stats?.total ?? null,
								tone: "default"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-labelledby": "combinations-heading",
					className: "mt-12",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "combinations-heading",
							className: "font-display text-xl font-bold",
							children: "Subject combinations offered"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-muted-foreground",
							children: school.combinations ? `${school.combinations.length} combinations on record.` : "Combination count is not available for this school."
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "w-full sm:max-w-xs",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
								htmlFor: "school-combination-search",
								className: "mb-1.5 block text-sm font-medium",
								children: "Filter combinations"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
									className: "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
									"aria-hidden": "true"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
									id: "school-combination-search",
									value: query,
									onChange: (e) => {
										setQuery(e.target.value);
										setVisible(PAGE_SIZE);
									},
									placeholder: "Code, subject or pathway",
									className: "h-11 rounded-xl pl-9"
								})]
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5",
						children: combinations.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
							title: school.combinations ? "No combinations found" : "Combination records unavailable",
							description: query ? "No combinations match your filter. Try a different subject or code." : school.combinations ? "This school has no subject combinations recorded yet." : "Subject combination data is not available in this school profile.",
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
								className: "size-6",
								"aria-hidden": "true"
							}),
							action: query ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								onClick: () => setQuery(""),
								children: "Clear filter"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "outline",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/",
									children: "Find other schools"
								})
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
							children: combinations.slice(0, visible).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "surface-card flex h-full flex-col gap-3 p-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-lg bg-ink px-2.5 py-1 font-display text-xs font-bold tracking-wider text-ink-foreground",
										children: c.code
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-semibold text-muted-foreground",
										children: pathwayLabel(c.pathway)
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "flex flex-wrap gap-1.5",
									children: splitSubjects(c.name).map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground",
										children: s
									}, s))
								})]
							}, `${c.code}-${c.name}`))
						}), visible < combinations.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-6 flex justify-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "outline",
								onClick: () => setVisible((v) => v + PAGE_SIZE),
								children: [
									"Show more (",
									combinations.length - visible,
									" left)"
								]
							})
						})] })
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdvancedInsights, { school })
			]
		})]
	});
}
function StatCard({ label, value, tone }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "surface-card p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("inline-block rounded-full px-2.5 py-1 text-xs font-semibold", {
				primary: "bg-primary-soft text-primary",
				success: "bg-success-soft text-success",
				warm: "bg-warm-soft text-warm",
				default: "bg-secondary text-secondary-foreground"
			}[tone]),
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 font-display text-3xl font-bold",
			children: value ?? "—"
		})]
	});
}
//#endregion
export { SchoolDetailsPage as component };
