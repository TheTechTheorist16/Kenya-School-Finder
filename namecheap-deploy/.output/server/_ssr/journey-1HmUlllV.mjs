import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { E as ListChecks, R as Compass, p as Search } from "../_libs/lucide-react.mjs";
import { a as QuestCard, i as LevelProgress, o as useJourney, t as FunFacts } from "./Journey-YLnzviZH.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/journey-1HmUlllV.js
var import_jsx_runtime = require_jsx_runtime();
function JourneyPage() {
	const { main, bonus } = useJourney();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
				children: "Your progress"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl font-bold sm:text-4xl",
				children: "School Journey"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-2xl text-muted-foreground",
				children: "Every quest below is completed by your real actions on this site — choosing a pathway, exploring schools and building your list of 8. Nothing here changes your selections."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LevelProgress, { className: "mt-8" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-xl font-bold",
					children: "Main quests"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-4 grid gap-3 sm:grid-cols-2",
					children: main.map((quest) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestCard, { quest }, quest.id))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-bold",
						children: "Bonus quests"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Optional extras for exploring school information and learning fun facts."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-4 grid gap-3 sm:grid-cols-2",
						children: bonus.map((quest) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QuestCard, { quest }, quest.id))
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mt-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl font-bold",
						children: "School fun facts"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Reveal a fact to learn something new about Kenyan senior schools."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FunFacts, {})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-12 flex flex-wrap gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						className: "h-11 rounded-xl px-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Continue your pathway"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						className: "h-11 rounded-xl px-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/search",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Search schools"]
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						className: "h-11 rounded-xl px-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/my-schools",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
								className: "size-4",
								"aria-hidden": "true"
							}), "My schools"]
						})
					})
				]
			})
		]
	});
}
//#endregion
export { JourneyPage as component };
