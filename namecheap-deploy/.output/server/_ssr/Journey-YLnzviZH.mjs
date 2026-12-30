import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { W as Check, a as Trophy, c as Star, l as Sparkles, w as Lock } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/Journey-YLnzviZH.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MAIN_QUESTS = [
	{
		id: "pathway",
		title: "Choose a pathway",
		description: "Pick the senior school pathway that fits your interests.",
		xp: 40,
		isComplete: (s) => s.hasPathway
	},
	{
		id: "track",
		title: "Choose a track",
		description: "Narrow your pathway down to a specific track.",
		xp: 40,
		isComplete: (s) => s.hasTrack
	},
	{
		id: "combination",
		title: "Choose a subject combination",
		description: "Lock in the three subjects you want to study.",
		xp: 60,
		isComplete: (s) => s.hasCombination
	},
	{
		id: "first-school",
		title: "Select your first school",
		description: "Add your first school to your shortlist.",
		xp: 60,
		isComplete: (s) => s.selectedCount >= 1,
		progress: (s) => ({
			current: Math.min(s.selectedCount, 1),
			target: 1
		})
	},
	{
		id: "four-schools",
		title: "Select 4 schools",
		description: "Build up a balanced shortlist across clusters.",
		xp: 90,
		isComplete: (s) => s.selectedCount >= 4,
		progress: (s) => ({
			current: Math.min(s.selectedCount, 4),
			target: 4
		})
	},
	{
		id: "all-schools",
		title: "Select all 8 schools",
		description: "Fill every slot on your school list.",
		xp: 120,
		isComplete: (s) => s.selectedCount >= s.maxSchools,
		progress: (s) => ({
			current: Math.min(s.selectedCount, s.maxSchools),
			target: s.maxSchools
		})
	},
	{
		id: "explore-details",
		title: "Explore selected school details",
		description: "Open the full details of a school you selected.",
		xp: 50,
		isUnlocked: (s) => s.selectedCount >= 1,
		isComplete: (s) => s.exploredSelectedCount >= 1,
		progress: (s) => ({
			current: Math.min(s.exploredSelectedCount, 1),
			target: 1
		})
	},
	{
		id: "review-all",
		title: "Review your 8 schools",
		description: "Open the details of every school on your final list.",
		xp: 100,
		isUnlocked: (s) => s.selectedCount >= s.maxSchools,
		isComplete: (s) => s.selectedCount >= s.maxSchools && s.exploredSelectedCount >= s.maxSchools,
		progress: (s) => ({
			current: Math.min(s.exploredSelectedCount, s.maxSchools),
			target: s.maxSchools
		})
	},
	{
		id: "final-list",
		title: "Complete your final school list",
		description: "Download the PDF report of your 8 selected schools.",
		xp: 150,
		isUnlocked: (s) => s.selectedCount >= s.maxSchools,
		isComplete: (s) => s.selectedCount >= s.maxSchools && s.reportDownloaded
	}
];
var BONUS_QUESTS = [
	{
		id: "bonus-explorer",
		title: "School explorer",
		description: "Open the details of 3 different schools.",
		xp: 40,
		bonus: true,
		isComplete: (s) => s.exploredCount >= 3,
		progress: (s) => ({
			current: Math.min(s.exploredCount, 3),
			target: 3
		})
	},
	{
		id: "bonus-deep-dive",
		title: "Deep dive researcher",
		description: "Open the details of 6 different schools.",
		xp: 60,
		bonus: true,
		isComplete: (s) => s.exploredCount >= 6,
		progress: (s) => ({
			current: Math.min(s.exploredCount, 6),
			target: 6
		})
	},
	{
		id: "bonus-fun-facts",
		title: "Fun fact collector",
		description: "Reveal 3 school fun facts.",
		xp: 40,
		bonus: true,
		isComplete: (s) => s.funFactsSeen >= 3,
		progress: (s) => ({
			current: Math.min(s.funFactsSeen, 3),
			target: 3
		})
	},
	{
		id: "bonus-fun-facts-all",
		title: "School trivia champion",
		description: "Reveal every school fun fact.",
		xp: 60,
		bonus: true,
		isComplete: (s) => s.funFactsSeen >= FUN_FACTS.length,
		progress: (s) => ({
			current: Math.min(s.funFactsSeen, FUN_FACTS.length),
			target: FUN_FACTS.length
		})
	}
];
var ALL_QUESTS = [...MAIN_QUESTS, ...BONUS_QUESTS];
/** Main quests unlock in order; bonus quests are always available. */
function evaluateQuests(snapshot) {
	const build = (quest, status) => {
		const { progress, isUnlocked: _isUnlocked, ...rest } = quest;
		return {
			...rest,
			status,
			...progress ? { progress: progress(snapshot) } : {}
		};
	};
	let previousComplete = true;
	const main = MAIN_QUESTS.map((quest) => {
		const complete = quest.isComplete(snapshot);
		const unlocked = quest.isUnlocked ? quest.isUnlocked(snapshot) : previousComplete;
		const status = complete ? "complete" : unlocked ? "active" : "locked";
		previousComplete = complete;
		return build(quest, status);
	});
	const bonus = BONUS_QUESTS.map((quest) => build(quest, quest.isComplete(snapshot) ? "complete" : "active"));
	const completed = [...main, ...bonus].filter((q) => q.status === "complete");
	return {
		main,
		bonus,
		completedIds: completed.map((q) => q.id),
		xp: completed.reduce((sum, q) => sum + q.xp, 0),
		totalXp: ALL_QUESTS.reduce((sum, q) => sum + q.xp, 0)
	};
}
var LEVELS = [
	{
		name: "Explorer",
		minXp: 0,
		blurb: "Just getting started on your journey."
	},
	{
		name: "School Scout",
		minXp: 120,
		blurb: "You know what you want to study."
	},
	{
		name: "Future Scholar",
		minXp: 280,
		blurb: "Your shortlist is taking shape."
	},
	{
		name: "School Strategist",
		minXp: 480,
		blurb: "A balanced list across clusters."
	},
	{
		name: "Application Ready",
		minXp: 700,
		blurb: "Your final school list is complete."
	}
];
function levelForXp(xp) {
	let index = 0;
	for (let i = 0; i < LEVELS.length; i += 1) if (xp >= LEVELS[i].minXp) index = i;
	const current = LEVELS[index];
	const next = LEVELS[index + 1] ?? null;
	const span = next ? next.minXp - current.minXp : 1;
	const into = xp - current.minXp;
	return {
		index,
		current,
		next,
		xpIntoLevel: into,
		xpForNextLevel: next ? next.minXp - xp : 0,
		percent: next ? Math.min(100, Math.round(into / span * 100)) : 100
	};
}
var FUN_FACTS = [
	{
		id: "clusters",
		title: "Why clusters exist",
		fact: "Senior schools are grouped into clusters (C1–C4). The clusters help spread applications across schools so students in every part of the country have a fair shot at a place."
	},
	{
		id: "pathways",
		title: "Three pathways, many futures",
		fact: "Senior school is organised into STEM, Arts & Sports Science, and Social Sciences pathways — and each pathway has tracks that lead to very different careers."
	},
	{
		id: "combinations",
		title: "Subjects come in threes",
		fact: "Instead of picking single subjects, students choose a combination of three subjects, so your combination matters more than any single subject choice."
	},
	{
		id: "boarding",
		title: "Day, boarding — or both",
		fact: "Many Kenyan senior schools run both day and boarding streams, which is why the accommodation field on a school profile can list more than one option."
	},
	{
		id: "knec",
		title: "Every school has a code",
		fact: "The KNEC code is a school's unique national ID. It is the safest way to confirm you are looking at the right school when two schools share a similar name."
	},
	{
		id: "counties",
		title: "47 counties of choice",
		fact: "Schools are spread across all 47 counties and hundreds of sub-counties, so filtering by county is usually the fastest way to shorten a long results list."
	}
];
/**
* Derives School Journey quest progress from the student's real data:
* wizard choices, selected schools, explored school details and the PDF report.
*/
function useJourney() {
	const { pathway, track, combination, selectedSchools, journey } = useSearchContext();
	return (0, import_react.useMemo)(() => {
		const explored = new Set(journey.exploredSchoolIds);
		const snapshot = {
			hasPathway: Boolean(pathway),
			hasTrack: Boolean(track),
			hasCombination: Boolean(combination),
			selectedCount: selectedSchools.length,
			maxSchools: 8,
			exploredSelectedCount: selectedSchools.filter((s) => explored.has(s.school.school_id)).length,
			exploredCount: explored.size,
			funFactsSeen: journey.funFactsSeen.length,
			reportDownloaded: journey.reportDownloaded
		};
		const result = evaluateQuests(snapshot);
		return {
			snapshot,
			...result,
			level: levelForXp(result.xp),
			celebratedQuestIds: journey.celebratedQuestIds
		};
	}, [
		pathway,
		track,
		combination,
		selectedSchools,
		journey
	]);
}
/**
* Fires a subtle celebration toast the first time each quest is completed.
* Mounted once at the app root so it works wherever the student is.
*/
function JourneyCelebrations() {
	const { markQuestsCelebrated } = useSearchContext();
	const { completedIds, celebratedQuestIds, main, bonus, level } = useJourney();
	const seededRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		const fresh = completedIds.filter((id) => !celebratedQuestIds.includes(id));
		if (fresh.length === 0) return;
		if (!seededRef.current && celebratedQuestIds.length === 0 && completedIds.length > 1) {
			seededRef.current = true;
			markQuestsCelebrated(completedIds);
			return;
		}
		seededRef.current = true;
		const all = [...main, ...bonus];
		fresh.forEach((id) => {
			const quest = all.find((q) => q.id === id);
			if (!quest) return;
			toast.success(`Quest complete — ${quest.title}`, {
				description: `+${quest.xp} XP · ${level.current.name}`,
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
					className: "size-4 text-primary",
					"aria-hidden": "true"
				})
			});
		});
		markQuestsCelebrated(fresh);
	}, [
		completedIds,
		celebratedQuestIds,
		main,
		bonus,
		level,
		markQuestsCelebrated
	]);
	return null;
}
function LevelProgress({ className }) {
	const { xp, totalXp, level, completedIds } = useJourney();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("surface-card p-5 sm:p-6", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-[var(--shadow-glow)]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
							className: "size-6",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground",
							children: ["Level ", level.index + 1]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-display text-xl font-bold",
							children: level.current.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm text-muted-foreground",
							children: level.current.blurb
						})
					] })]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "text-right",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-display text-2xl font-bold text-primary",
						children: [xp, " XP"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							completedIds.length,
							" quests complete · ",
							totalXp,
							" XP total"
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-2.5 w-full overflow-hidden rounded-full bg-secondary",
					role: "progressbar",
					"aria-valuenow": level.percent,
					"aria-valuemin": 0,
					"aria-valuemax": 100,
					"aria-label": "Level progress",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-full rounded-full bg-primary transition-[width] duration-700 ease-out",
						style: { width: `${level.percent}%` }
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted-foreground",
					children: level.next ? `${level.xpForNextLevel} XP to ${level.next.name}` : "Top level reached — your list is application ready."
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "mt-5 flex flex-wrap gap-2",
				children: LEVELS.map((l, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
					className: cn("rounded-full px-3 py-1 text-xs font-semibold", i < level.index && "bg-success-soft text-success", i === level.index && "bg-primary text-primary-foreground", i > level.index && "bg-secondary text-muted-foreground"),
					children: l.name
				}, l.name))
			})
		]
	});
}
function QuestCard({ quest }) {
	const complete = quest.status === "complete";
	const locked = quest.status === "locked";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: cn("surface-card flex gap-3 p-4 transition-all duration-300", complete && "border-success/40 bg-success-soft/35 quest-pop", locked && "opacity-60", !complete && !locked && "hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn("grid size-9 shrink-0 place-items-center rounded-xl", complete ? "bg-success text-success-foreground" : locked ? "bg-secondary text-muted-foreground" : "bg-primary-soft text-primary"),
			"aria-hidden": "true",
			children: complete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-4" }) : locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "size-4" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0 flex-1",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
							className: "font-display text-sm font-bold",
							children: quest.title
						}),
						quest.bonus && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "rounded-full bg-warm-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-warm",
							children: "Bonus"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: cn("ml-auto shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold", complete ? "bg-success text-success-foreground" : "bg-secondary text-secondary-foreground"),
							children: [
								"+",
								quest.xp,
								" XP"
							]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: quest.description
				}),
				quest.progress && quest.progress.target > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "h-1.5 w-full overflow-hidden rounded-full bg-secondary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: cn("h-full rounded-full transition-[width] duration-500", complete ? "bg-success" : "bg-primary"),
							style: { width: `${quest.progress.current / quest.progress.target * 100}%` }
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-[11px] font-medium text-muted-foreground",
						children: [
							quest.progress.current,
							" / ",
							quest.progress.target
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground",
					children: complete ? "Completed" : locked ? "Locked" : "Available now"
				})
			]
		})]
	});
}
function FunFacts() {
	const { journey, markFunFactSeen } = useSearchContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "grid gap-3 sm:grid-cols-2",
		children: FUN_FACTS.map((fact) => {
			const seen = journey.funFactsSeen.includes(fact.id);
			return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: cn("surface-card p-4", seen && "quest-pop"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-sm font-bold",
					children: fact.title
				}), seen ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: fact.fact
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					className: "mt-3 h-9 rounded-xl",
					onClick: () => markFunFactSeen(fact.id),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
						className: "size-4",
						"aria-hidden": "true"
					}), "Reveal fun fact"]
				})]
			}, fact.id);
		})
	});
}
/** Compact progress strip usable on other pages. */
function JourneySummary({ className }) {
	const { xp, level, completedIds, main } = useJourney();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
		to: "/journey",
		className: cn("surface-card flex flex-wrap items-center gap-4 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]", className),
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trophy, {
					className: "size-5",
					"aria-hidden": "true"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground",
					children: "School Journey"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "block font-display text-sm font-bold",
					children: [
						level.current.name,
						" · ",
						xp,
						" XP"
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "ml-auto flex items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "hidden text-xs text-muted-foreground sm:block",
					children: [
						completedIds.filter((id) => main.some((q) => q.id === id)).length,
						" / ",
						main.length,
						" quests"
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "h-2 w-24 overflow-hidden rounded-full bg-secondary",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block h-full rounded-full bg-primary transition-[width] duration-700",
						style: { width: `${level.percent}%` }
					})
				})]
			})
		]
	});
}
//#endregion
export { QuestCard as a, LevelProgress as i, JourneyCelebrations as n, useJourney as o, JourneySummary as r, FunFacts as t };
