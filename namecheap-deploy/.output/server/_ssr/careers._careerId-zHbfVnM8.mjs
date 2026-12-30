import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { D as Lightbulb, F as ExternalLink, J as Briefcase, P as GraduationCap, X as BookOpen, et as ArrowLeft, l as Sparkles, n as Wrench, x as MapPin } from "../_libs/lucide-react.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
import { n as titleCase } from "./format-RvOB5-fl.mjs";
import { t as pathwayLabel } from "./pathways-DBMzZpOk.mjs";
import { t as Route } from "./careers._careerId-Dn_W8tXL.mjs";
import { n as api, r as apiErrorMessage, t as Skeleton } from "./skeleton-CqZWWrK7.mjs";
import { a as resolveCareer, i as recommendCareers } from "./careers-BZRFhyg9.mjs";
import { n as ErrorState } from "./States-C3Ig7Uzm.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/careers._careerId-zHbfVnM8.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function CareerDetailPage() {
	const { careerId } = Route.useParams();
	const { pathway, track, combination } = useSearchContext();
	const careerQuery = useQuery({
		queryKey: ["career", careerId],
		queryFn: () => api.getCareer(careerId),
		retry: false,
		staleTime: 1800 * 1e3
	});
	const career = (0, import_react.useMemo)(() => resolveCareer(careerId, careerQuery.data), [careerId, careerQuery.data]);
	const fitReasons = (0, import_react.useMemo)(() => {
		if (!career) return [];
		const [match] = recommendCareers([career], {
			pathway,
			track,
			combinationName: combination?.name ?? null,
			interests: [],
			skills: []
		});
		return match?.reasons ?? [];
	}, [
		career,
		pathway,
		track,
		combination
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-4xl px-4 py-14 sm:px-6 lg:px-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
			to: "/careers",
			className: "inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {
				className: "size-4",
				"aria-hidden": "true"
			}), "Back to Career Explorer"]
		}), careerQuery.isError && !career ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
			message: apiErrorMessage(careerQuery.error),
			onRetry: () => careerQuery.refetch()
		}) : !career ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6 space-y-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-28 rounded-2xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skeleton, { className: "h-40 rounded-2xl" })]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "surface-card mt-6 p-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-12 shrink-0 place-items-center rounded-2xl bg-primary-soft text-primary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Briefcase, {
							className: "size-6",
							"aria-hidden": "true"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-3xl font-bold",
						children: career.name
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-secondary px-2.5 py-1 text-secondary-foreground",
								children: titleCase(career.category)
							}),
							career.pathway && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "rounded-full bg-primary-soft px-2.5 py-1 text-primary",
								children: [pathwayLabel(career.pathway), " pathway"]
							}),
							career.track && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-success-soft px-2.5 py-1 text-success",
								children: titleCase(career.track)
							})
						]
					})] })]
				}), career.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-4 text-muted-foreground",
					children: career.description
				})]
			}),
			fitReasons.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Section, {
				title: "Why it may fit your subjects",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
					className: "size-4",
					"aria-hidden": "true"
				}),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-2 text-sm text-muted-foreground",
					children: fitReasons.map((reason) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: ["• ", reason] }, reason))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-xs text-muted-foreground",
					children: "Guidance only — a subject combination does not guarantee eligibility for any course or job."
				})]
			}),
			career.subjects.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Subjects that commonly lead here",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BookOpen, {
					className: "size-4",
					"aria-hidden": "true"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: career.subjects.map((subject) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground",
						children: subject
					}, subject))
				})
			}),
			career.skills.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Important skills",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wrench, {
					className: "size-4",
					"aria-hidden": "true"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: career.skills.map((skill) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-full bg-primary-soft px-3 py-1.5 text-xs font-medium text-primary",
						children: skill
					}, skill))
				})
			}),
			career.education_level && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Education & qualifications",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraduationCap, {
					className: "size-4",
					"aria-hidden": "true"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: career.education_level
				})
			}),
			career.work_environment && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Work environment",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
					className: "size-4",
					"aria-hidden": "true"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: career.work_environment
				})
			}),
			career.fun_fact && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Section, {
				title: "Fun fact",
				icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lightbulb, {
					className: "size-4",
					"aria-hidden": "true"
				}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: career.fun_fact
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "mt-6 rounded-2xl border border-border/70 bg-secondary/40 p-5 text-xs text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
					"Source:",
					" ",
					career.source_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
						href: career.source_url,
						target: "_blank",
						rel: "noreferrer noopener",
						className: "inline-flex items-center gap-1 font-medium text-primary hover:underline",
						children: [career.source_url, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, {
							className: "size-3",
							"aria-hidden": "true"
						})]
					}) : "Not recorded"
				] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1",
					children: ["Last verified: ", career.last_verified ?? "Not recorded"]
				})]
			})
		] })]
	});
}
function Section({ title, icon, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "surface-card mt-5 p-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
			className: "flex items-center gap-2 font-display text-lg font-bold",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid size-8 place-items-center rounded-lg bg-secondary text-secondary-foreground",
				children: icon
			}), title]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-3",
			children
		})]
	});
}
//#endregion
export { CareerDetailPage as component };
