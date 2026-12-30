import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { b as Link, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { $ as ArrowRight, H as ChevronRight, O as Layers, P as GraduationCap, R as Compass, W as Check, X as BookOpen, et as ArrowLeft, l as Sparkles, m as School, p as Search, t as X, u as SlidersHorizontal } from "../_libs/lucide-react.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
import { n as titleCase, t as splitSubjects } from "./format-RvOB5-fl.mjs";
import { n as pathwayTheme, t as pathwayLabel } from "./pathways-DBMzZpOk.mjs";
import { n as api, r as apiErrorMessage, t as Skeleton } from "./skeleton-CqZWWrK7.mjs";
import { n as ErrorState, t as EmptyState } from "./States-C3Ig7Uzm.mjs";
import { n as useQueries, t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as Label, t as Input } from "./label-CwWTNQoo.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-DxHg2FK2.mjs";
import { t as SchoolCard } from "./SchoolCard-BpPd8FbB.mjs";
import { t as SchoolCardSkeletonGrid } from "./SchoolCardSkeleton-PflRVMW4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BacdGEgE.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var STEPS$1 = [
	{
		icon: Compass,
		title: "Choose a pathway",
		body: "STEM, Social Sciences or Arts & Sports Science."
	},
	{
		icon: Layers,
		title: "Choose a track",
		body: "Narrow to the specialisation you care about."
	},
	{
		icon: GraduationCap,
		title: "Pick a combination",
		body: "Pre-set subject bundles, no guesswork."
	},
	{
		icon: Search,
		title: "Find matching schools",
		body: "Ranked, filterable and comparable."
	}
];
function Hero({ onStart }) {
	const stats = useQuery({
		queryKey: ["statistics"],
		queryFn: api.getStatistics,
		staleTime: 3600 * 1e3
	});
	const figures = [
		{
			label: "Schools",
			value: stats.data?.["schools"]
		},
		{
			label: "Subject combinations",
			value: stats.data?.["subject_combinations"]
		},
		{
			label: "Counties",
			value: 47
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "hero-gradient relative overflow-hidden rounded-b-[2.5rem] text-ink-foreground",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "max-w-3xl",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.2em]",
						children: "Senior school placement, simplified"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-5 font-display text-4xl font-bold leading-[1.05] sm:text-5xl lg:text-6xl",
						children: "Find the right secondary school in Kenya."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-5 max-w-2xl text-base opacity-85 sm:text-lg",
						children: "Find schools based on pathways, tracks and subject combinations — a guided four-step journey instead of a giant form."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-8 flex flex-wrap gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "lg",
							onClick: onStart,
							className: "h-12 rounded-xl px-6 text-base",
							children: "Start with a pathway"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "lg",
							variant: "outline",
							className: "h-12 rounded-xl border-white/25 bg-white/10 px-6 text-base text-ink-foreground hover:bg-white/20 hover:text-ink-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "/about",
								children: "How it works"
							})
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
						className: "mt-10 flex flex-wrap gap-x-10 gap-y-4",
						children: figures.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
							className: "text-xs uppercase tracking-widest opacity-70",
							children: f.label
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
							className: "font-display text-2xl font-bold",
							children: f.value === void 0 ? "—" : f.value.toLocaleString()
						})] }, f.label))
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
				children: STEPS$1.map((step, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "rounded-2xl border border-white/15 bg-white/8 p-5 backdrop-blur-sm transition-colors hover:bg-white/14",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-2 text-xs font-semibold uppercase tracking-widest opacity-70",
							children: ["Step ", i + 1]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(step.icon, {
							className: "mt-3 size-5",
							"aria-hidden": "true"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 font-display text-base font-bold",
							children: step.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm opacity-80",
							children: step.body
						})
					]
				}, step.title))
			})]
		})
	});
}
var EXAMPLE_PROMPTS = [
	"Find C1 schools in Nairobi.",
	"Compare two schools.",
	"Find schools offering my preferred subject combination."
];
function AssistantDiscovery() {
	const navigate = useNavigate();
	const [prompt, setPrompt] = (0, import_react.useState)("");
	const inputRef = (0, import_react.useRef)(null);
	function openAssistantWithPrompt(value) {
		const trimmed = value.trim();
		if (!trimmed) {
			inputRef.current?.focus();
			return;
		}
		navigate({
			to: "/assistant",
			search: { q: trimmed.slice(0, 4e3) }
		});
	}
	function handleSubmit(event) {
		event.preventDefault();
		openAssistantWithPrompt(prompt);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "ai-discovery-heading",
		className: "relative overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary-soft/80 via-card to-card p-6 shadow-[var(--shadow-soft)] sm:p-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			"aria-hidden": "true",
			className: "pointer-events-none absolute -right-16 -top-16 size-56 rounded-full bg-primary/10 blur-3xl"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-2xl",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-card/80 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-primary",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
									className: "size-3.5",
									"aria-hidden": "true"
								}), "AI School Guide"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								id: "ai-discovery-heading",
								className: "mt-3 font-display text-2xl font-bold tracking-tight text-foreground sm:text-3xl",
								children: "Find your school, faster."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 text-sm text-muted-foreground sm:text-base",
								children: "Describe what you're looking for in plain language — county, cluster, pathway, or subject combination — and continue in the AI school guide."
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/assistant",
						className: "inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-border bg-card/80 px-3.5 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary sm:text-sm",
						children: ["Open AI guide", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
							className: "size-3.5",
							"aria-hidden": "true"
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: handleSubmit,
					className: "mt-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "home-ai-prompt",
						className: "sr-only",
						children: "Describe the schools you want to find"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col gap-2 rounded-2xl border border-border bg-background/95 p-2 shadow-sm transition-shadow focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-ring/25 sm:flex-row sm:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-w-0 flex-1 items-center gap-2 pl-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
								className: "size-4 shrink-0 text-primary",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "home-ai-prompt",
								ref: inputRef,
								type: "text",
								value: prompt,
								onChange: (event) => setPrompt(event.target.value),
								placeholder: "Find C1 schools in Nairobi offering STEM subjects...",
								maxLength: 4e3,
								className: "h-10 border-0 bg-transparent px-1 text-sm shadow-none focus-visible:ring-0 sm:text-base"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "submit",
							className: "h-10 w-full shrink-0 rounded-xl px-5 font-semibold sm:w-auto",
							children: ["Ask AI", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
								className: "size-4",
								"aria-hidden": "true"
							})]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap items-center gap-2",
					"aria-label": "Example prompts",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs font-medium text-muted-foreground",
						children: "Try:"
					}), EXAMPLE_PROMPTS.map((example) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => openAssistantWithPrompt(example),
						className: "rounded-full border border-border bg-card px-3 py-1.5 text-left text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary-soft hover:text-primary sm:text-[13px]",
						children: example
					}, example))]
				})
			]
		})]
	});
}
var STEPS = [
	{
		id: 1,
		label: "Pathway"
	},
	{
		id: 2,
		label: "Track"
	},
	{
		id: 3,
		label: "Subject combination"
	},
	{
		id: 4,
		label: "Schools"
	}
];
function StepProgress() {
	const { step, goToStep, pathway, track, combination } = useSearchContext();
	const values = {
		1: pathwayLabel(pathway) || "Not selected",
		2: titleCase(track) || "Not selected",
		3: combination ? combination.code : "Not selected",
		4: combination ? "Ready" : "Locked"
	};
	const unlocked = {
		1: true,
		2: Boolean(pathway),
		3: Boolean(track),
		4: Boolean(combination)
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		"aria-label": "Progress",
		className: "surface-card p-2 sm:p-3",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "flex snap-x gap-2 overflow-x-auto sm:grid sm:grid-cols-4 sm:overflow-visible",
			children: STEPS.map((s, index) => {
				const isCurrent = step === s.id;
				const isDone = s.id < step && unlocked[s.id];
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "min-w-[9.5rem] flex-1 snap-start",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						onClick: () => unlocked[s.id] && goToStep(s.id),
						disabled: !unlocked[s.id],
						"aria-current": isCurrent ? "step" : void 0,
						className: cn("group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all", isCurrent ? "bg-primary-soft ring-2 ring-primary/50" : "hover:bg-accent disabled:cursor-not-allowed disabled:opacity-55"),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("grid size-8 shrink-0 place-items-center rounded-lg text-xs font-bold", isDone ? "bg-success text-success-foreground" : isCurrent ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"),
								children: isDone ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "size-4",
									"aria-hidden": "true"
								}) : s.id
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "block text-[10px] font-semibold uppercase tracking-widest text-muted-foreground",
										children: ["Step ", s.id]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block truncate text-sm font-semibold",
										children: s.label
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "block truncate text-xs text-muted-foreground",
										children: values[s.id]
									})
								]
							}),
							index < STEPS.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
								className: "ml-auto hidden size-4 text-muted-foreground lg:block",
								"aria-hidden": "true"
							})
						]
					})
				}, s.id);
			})
		})
	});
}
function PathwaySelector() {
	const { pathway, selectPathway } = useSearchContext();
	const pathwaysQuery = useQuery({
		queryKey: ["pathways"],
		queryFn: api.getPathways,
		staleTime: 1800 * 1e3
	});
	const pathways = pathwaysQuery.data ?? [];
	const trackQueries = useQueries({ queries: pathways.map((p) => ({
		queryKey: ["tracks", p],
		queryFn: () => api.getTracks(p),
		staleTime: 1800 * 1e3
	})) });
	if (pathwaysQuery.isError) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
		message: apiErrorMessage(pathwaysQuery.error),
		onRetry: () => pathwaysQuery.refetch()
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "pathway-heading",
		className: "fade-up",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
			id: "pathway-heading",
			eyebrow: "Step 1",
			title: "Choose a pathway",
			description: "Senior school is organised into three pathways. Pick the one that matches the learner's strengths and career direction."
		}), pathwaysQuery.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-5 md:grid-cols-3",
			children: Array.from({ length: 3 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-56 rounded-2xl" }, i))
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-5 md:grid-cols-3",
			children: pathways.map((p, index) => {
				const theme = pathwayTheme(p);
				const Icon = theme.icon;
				const trackCount = trackQueries[index]?.data?.length;
				const selected = pathway === p;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => selectPathway(p),
					"aria-pressed": selected,
					className: cn("surface-card group relative flex h-full flex-col items-start gap-4 p-6 text-left transition-all duration-300", "hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]", selected && cn("ring-2", theme.ring, "shadow-[var(--shadow-lift)]")),
					children: [
						selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-success px-2 py-1 text-[11px] font-semibold text-success-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
								className: "size-3",
								"aria-hidden": "true"
							}), " Selected"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: cn("grid size-12 place-items-center rounded-2xl", theme.iconWrap),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
								className: "size-6",
								"aria-hidden": "true"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block font-display text-lg font-bold",
							children: pathwayLabel(p)
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mt-1.5 block text-sm text-muted-foreground",
							children: theme.description
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-auto flex w-full items-center justify-between pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("rounded-full px-2.5 py-1 text-xs font-semibold", theme.chip),
								children: trackCount === void 0 ? "Loading tracks…" : `${trackCount} tracks`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
								className: "size-4 text-muted-foreground transition-transform group-hover:translate-x-1",
								"aria-hidden": "true"
							})]
						})
					]
				}, p);
			})
		})]
	});
}
function SectionHeading({ id, eyebrow, title, description, action }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
					children: eyebrow
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					id,
					className: "mt-2 font-display text-2xl font-bold sm:text-3xl",
					children: title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: description
				})
			]
		}), action]
	});
}
function TrackSelector() {
	const { pathway, track, selectTrack, goToStep } = useSearchContext();
	const tracksQuery = useQuery({
		queryKey: ["tracks", pathway],
		queryFn: () => api.getTracks(pathway),
		enabled: Boolean(pathway),
		staleTime: 1800 * 1e3
	});
	const tracks = tracksQuery.data ?? [];
	const comboQueries = useQueries({ queries: tracks.map((t) => ({
		queryKey: ["combinations", t],
		queryFn: () => api.getCombinations(t),
		staleTime: 1800 * 1e3
	})) });
	const theme = pathwayTheme(pathway ?? "");
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "track-heading",
		className: "fade-up",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
			id: "track-heading",
			eyebrow: "Step 2",
			title: `Choose a track in ${pathwayLabel(pathway)}`,
			description: "Tracks group related subject combinations. Pick the area the learner wants to specialise in.",
			action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "ghost",
				onClick: () => goToStep(1),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
					className: "size-4",
					"aria-hidden": "true"
				}), "Back to pathways"]
			})
		}), tracksQuery.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
			message: apiErrorMessage(tracksQuery.error),
			onRetry: () => tracksQuery.refetch()
		}) : tracksQuery.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
			children: Array.from({ length: 3 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-48 rounded-2xl" }, i))
		}) : tracks.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
			title: "No tracks listed",
			description: "This pathway has no tracks in the current dataset. Try another pathway.",
			icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, {
				className: "size-6",
				"aria-hidden": "true"
			})
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "grid gap-5 sm:grid-cols-2 lg:grid-cols-3",
			children: tracks.map((t, index) => {
				const selected = track === t;
				const count = comboQueries[index]?.data?.length;
				const Icon = theme.icon;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					type: "button",
					onClick: () => selectTrack(t),
					"aria-pressed": selected,
					className: cn("surface-card group flex h-full flex-col items-start gap-3 p-5 text-left transition-all duration-300", "hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]", selected && cn("ring-2", theme.ring)),
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex w-full items-start justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("grid size-11 place-items-center rounded-2xl", theme.iconWrap),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-5",
									"aria-hidden": "true"
								})
							}), selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-1 rounded-full bg-success px-2 py-1 text-[11px] font-semibold text-success-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
									className: "size-3",
									"aria-hidden": "true"
								}), " Selected"]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-display text-base font-bold",
							children: titleCase(t)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm text-muted-foreground",
							children: [
								titleCase(t),
								" subject combinations within the ",
								pathwayLabel(pathway),
								" pathway."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "mt-auto flex w-full items-center justify-between pt-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: cn("rounded-full px-2.5 py-1 text-xs font-semibold", theme.chip),
								children: count === void 0 ? "Loading…" : `${count} combinations`
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {
								className: "size-4 text-muted-foreground transition-transform group-hover:translate-x-1",
								"aria-hidden": "true"
							})]
						})
					]
				}, t);
			})
		})]
	});
}
var PAGE_SIZE = 24;
function CombinationSelector() {
	const { track, pathway, combination, selectCombination, goToStep } = useSearchContext();
	const [query, setQuery] = (0, import_react.useState)("");
	const [visible, setVisible] = (0, import_react.useState)(PAGE_SIZE);
	const combosQuery = useQuery({
		queryKey: ["combinations", track],
		queryFn: () => api.getCombinations(track),
		enabled: Boolean(track),
		staleTime: 1800 * 1e3
	});
	const filtered = (0, import_react.useMemo)(() => {
		const list = combosQuery.data ?? [];
		const q = query.trim().toLowerCase();
		if (!q) return list;
		return list.filter((c) => c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
	}, [combosQuery.data, query]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "combination-heading",
		className: "fade-up",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				id: "combination-heading",
				eyebrow: "Step 3",
				title: "Pick a subject combination",
				description: "Combinations are pre-set by KICD — choose the bundle of subjects the learner wants to study.",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					onClick: () => goToStep(2),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
						className: "size-4",
						"aria-hidden": "true"
					}), "Back to tracks"]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-5 max-w-md",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
					htmlFor: "combination-search",
					className: "mb-1.5 block text-sm font-medium",
					children: "Search combinations"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						className: "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
						"aria-hidden": "true"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
						id: "combination-search",
						value: query,
						onChange: (e) => {
							setQuery(e.target.value);
							setVisible(PAGE_SIZE);
						},
						placeholder: "e.g. ST1004 or Chemistry",
						className: "h-11 rounded-xl pl-9"
					})]
				})]
			}),
			combosQuery.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				message: apiErrorMessage(combosQuery.error),
				onRetry: () => combosQuery.refetch()
			}) : combosQuery.isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
				children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-44 rounded-2xl" }, i))
			}) : filtered.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "No combinations found",
				description: "No subject combinations match your search in this track. Try a different subject or clear the search.",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
					className: "size-6",
					"aria-hidden": "true"
				}),
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: () => setQuery(""),
					children: "Clear search"
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
				children: filtered.slice(0, visible).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CombinationCard, {
					combination: c,
					selected: combination?.code === c.code,
					onSelect: () => {
						const resolvedTrack = c.track ?? track;
						selectCombination(resolvedTrack ? {
							...c,
							track: resolvedTrack
						} : c);
					},
					pathwayName: pathwayLabel(c.pathway ?? pathway),
					trackName: titleCase(c.track ?? track)
				}, c.code))
			}), visible < filtered.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-6 flex justify-center",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					onClick: () => setVisible((v) => v + PAGE_SIZE),
					children: [
						"Show more combinations (",
						filtered.length - visible,
						" left)"
					]
				})
			})] })
		]
	});
}
function CombinationCard({ combination, selected, onSelect, pathwayName, trackName }) {
	const subjects = splitSubjects(combination.name);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: cn("surface-card flex h-full flex-col gap-3 p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]", selected && "ring-2 ring-primary/60"),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "rounded-lg bg-ink px-2.5 py-1 font-display text-xs font-bold tracking-wider text-ink-foreground",
					children: combination.code
				}), selected && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "inline-flex items-center gap-1 rounded-full bg-success px-2 py-1 text-[11px] font-semibold text-success-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {
						className: "size-3",
						"aria-hidden": "true"
					}), " Selected"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "flex flex-wrap gap-1.5",
				children: subjects.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: "rounded-full bg-secondary px-2.5 py-1 text-xs font-medium text-secondary-foreground",
					children: s
				}, s))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [pathwayName, trackName ? ` · ${trackName}` : ""]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				onClick: onSelect,
				variant: selected ? "secondary" : "default",
				className: "mt-auto h-11 w-full rounded-xl",
				children: selected ? "Selected — find schools" : "Select combination"
			})
		]
	});
}
var ALL = "__all__";
/** De-duplicate API values that differ only by case/whitespace. */
function normalizeOptions(values) {
	const seen = /* @__PURE__ */ new Map();
	(values ?? []).forEach((v) => {
		const key = v.trim().toUpperCase();
		if (key && !seen.has(key)) seen.set(key, v.trim());
	});
	return Array.from(seen.values());
}
function Filters() {
	const { filters, setFilters, resetFilters } = useSearchContext();
	const counties = useQuery({
		queryKey: ["counties"],
		queryFn: api.getCounties,
		staleTime: Infinity
	});
	const clusters = useQuery({
		queryKey: ["clusters"],
		queryFn: api.getClusters,
		staleTime: Infinity
	});
	const genders = useQuery({
		queryKey: ["genders"],
		queryFn: api.getGenders,
		staleTime: Infinity
	});
	const accommodations = useQuery({
		queryKey: ["accommodations"],
		queryFn: api.getAccommodations,
		staleTime: Infinity
	});
	const institutionTypes = useQuery({
		queryKey: ["institution-types"],
		queryFn: api.getInstitutionTypes,
		staleTime: Infinity
	});
	const subCounties = useQuery({
		queryKey: ["sub-counties", filters.county],
		queryFn: () => api.getSubCounties(filters.county),
		enabled: Boolean(filters.county),
		staleTime: 1800 * 1e3
	});
	const activeCount = Object.values(filters).filter(Boolean).length;
	const update = (key, value) => {
		const next = {
			...filters,
			[key]: value === ALL ? null : value
		};
		if (key === "county") next.sub_county = null;
		setFilters(next);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "filters-heading",
		className: "surface-card p-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-4 flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
				id: "filters-heading",
				className: "flex items-center gap-2 font-display text-base font-bold",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, {
						className: "size-4 text-primary",
						"aria-hidden": "true"
					}),
					"Filters",
					activeCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "rounded-full bg-primary-soft px-2 py-0.5 text-xs font-semibold text-primary",
						children: [activeCount, " active"]
					})
				]
			}), activeCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "ghost",
				size: "sm",
				onClick: resetFilters,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
					className: "size-4",
					"aria-hidden": "true"
				}), "Clear"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-3",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterSelect, {
					id: "filter-county",
					label: "County",
					value: filters.county,
					options: normalizeOptions(counties.data),
					onChange: (v) => update("county", v)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterSelect, {
					id: "filter-sub-county",
					label: "Sub-county",
					value: filters.sub_county,
					options: normalizeOptions(subCounties.data),
					onChange: (v) => update("sub_county", v),
					disabled: !filters.county,
					hint: !filters.county ? "Select a county first" : void 0
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterSelect, {
					id: "filter-gender",
					label: "Gender",
					value: filters.gender,
					options: normalizeOptions(genders.data),
					onChange: (v) => update("gender", v)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterSelect, {
					id: "filter-accommodation",
					label: "Accommodation",
					value: filters.accommodation,
					options: normalizeOptions(accommodations.data),
					onChange: (v) => update("accommodation", v)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterSelect, {
					id: "filter-cluster",
					label: "Cluster",
					value: filters.cluster,
					options: normalizeOptions(clusters.data),
					onChange: (v) => update("cluster", v),
					transform: (v) => v
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilterSelect, {
					id: "filter-institution-type",
					label: "Institution type",
					value: filters.institution_type,
					options: normalizeOptions(institutionTypes.data),
					onChange: (v) => update("institution_type", v)
				})
			]
		})]
	});
}
function FilterSelect({ id, label, value, options, onChange, disabled, hint, transform = titleCase }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
			htmlFor: id,
			className: "mb-1.5 block text-sm font-medium",
			children: label
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
			value: value ?? ALL,
			onValueChange: onChange,
			disabled: disabled ?? false,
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
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted-foreground",
			children: hint
		})
	] });
}
function Results() {
	const { combination, filters, goToStep, resetFilters } = useSearchContext();
	const params = (0, import_react.useMemo)(() => ({
		...filters,
		combination_code: combination?.code ?? null
	}), [filters, combination]);
	const schoolsQuery = useQuery({
		queryKey: ["search", params],
		queryFn: () => api.searchSchools(params),
		enabled: Boolean(combination?.code),
		staleTime: 300 * 1e3
	});
	const schools = (0, import_react.useMemo)(() => {
		return [...schoolsQuery.data ?? []].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? ""));
	}, [schoolsQuery.data]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		"aria-labelledby": "results-heading",
		className: "fade-up",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SectionHeading, {
				id: "results-heading",
				eyebrow: "Step 4",
				title: "Schools offering your combination",
				description: combination ? `Showing schools that offer ${combination.code} — ${combination.name}. Narrow the list with the filters below.` : "Select a subject combination to see matching schools.",
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					onClick: () => goToStep(3),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
						className: "size-4",
						"aria-hidden": "true"
					}), "Back to combinations"]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Filters, {})
			}),
			schoolsQuery.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
				message: apiErrorMessage(schoolsQuery.error),
				onRetry: () => schoolsQuery.refetch()
			}) : schoolsQuery.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolCardSkeletonGrid, {}) : schools.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
				title: "No schools found",
				description: "No schools match this combination with your current filters. Try clearing a filter or widening your county selection.",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(School, {
					className: "size-6",
					"aria-hidden": "true"
				}),
				action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "outline",
					onClick: resetFilters,
					children: "Clear filters"
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mb-4 text-sm text-muted-foreground",
				role: "status",
				children: [
					schools.length,
					" school",
					schools.length === 1 ? "" : "s",
					" found · ordered by name"
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
				children: schools.map((school) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolCard, { school }, school.school_id))
			})] })
		]
	});
}
function HomePage() {
	const { step } = useSearchContext();
	const wizardRef = (0, import_react.useRef)(null);
	const scrollToWizard = () => wizardRef.current?.scrollIntoView({
		behavior: "smooth",
		block: "start"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Hero, { onStart: scrollToWizard }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mx-auto w-full max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 lg:pt-12",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AssistantDiscovery, {})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			ref: wizardRef,
			className: "mx-auto w-full max-w-7xl scroll-mt-20 px-4 py-10 sm:px-6 lg:px-8 lg:py-14",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-5 flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground",
						children: "Or browse step by step"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-1 font-display text-xl font-bold tracking-tight text-foreground sm:text-2xl",
						children: "Guided pathway finder"
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Filter manually by pathway, track and subject combination."
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(StepProgress, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-10",
					children: [
						step === 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PathwaySelector, {}),
						step === 2 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrackSelector, {}),
						step === 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CombinationSelector, {}),
						step === 4 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Results, {})
					]
				})
			]
		})
	] });
}
//#endregion
export { HomePage as component };
