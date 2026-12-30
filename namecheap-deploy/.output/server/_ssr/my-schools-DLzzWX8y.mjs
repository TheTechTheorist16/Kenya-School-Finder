import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn, t as Button } from "./button-BpE9Czok.mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { E as ListChecks, H as ChevronRight, I as Download, Q as ArrowUp, p as Search, s as Trash2, t as X, tt as ArrowDown, x as MapPin } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as PremiumButton, r as PremiumPromo } from "./Premium-DWPJEgWw.mjs";
import { n as useSearchContext } from "./SearchContext-CvgFbY6v.mjs";
import { n as titleCase } from "./format-RvOB5-fl.mjs";
import { t as EmptyState } from "./States-C3Ig7Uzm.mjs";
import { a as DialogOverlay$1, i as DialogDescription$1, n as DialogClose, o as DialogPortal$1, r as DialogContent$1, s as DialogTitle$1, t as Dialog$1 } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { r as JourneySummary } from "./Journey-YLnzviZH.mjs";
import { t as require_jspdf_node_min } from "../_libs/jspdf.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/my-schools-DLzzWX8y.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_jspdf_node_min = require_jspdf_node_min();
/** Clusters are always rendered in this fixed order. */
var CLUSTER_ORDER$1 = [
	"C1",
	"C2",
	"C3",
	"C4"
];
/** Normalise raw cluster strings ("C1", "Cluster 1", " c2 ") to "C1"…"C4". */
function normalizeCluster(raw) {
	if (!raw) return null;
	const match = raw.toUpperCase().match(/C\s*([1-4])/);
	return match ? `C${match[1]}` : null;
}
/** The cluster saved with the selection wins; fall back to the school record. */
function clusterOf(entry) {
	return normalizeCluster(entry.meta?.cluster) ?? normalizeCluster(entry.school.cluster);
}
/**
* The student's saved selections are the source of truth for pathway/track/
* combination. Use the most recent selection's meta, filling any gaps from the
* current wizard context.
*/
function resolveContext(selected, ctx) {
	const meta = [...selected].sort((a, b) => b.selected_at.localeCompare(a.selected_at)).find((e) => e.meta && (e.meta.pathway || e.meta.track || e.meta.combination_code))?.meta;
	return {
		pathway: meta?.pathway ?? ctx.pathway ?? null,
		track: meta?.track ?? ctx.track ?? null,
		combinationCode: meta?.combination_code ?? ctx.combinationCode ?? null,
		combinationName: meta?.combination_name ?? ctx.combinationName ?? null
	};
}
function groupByCluster(selected) {
	const groups = new Map(CLUSTER_ORDER$1.map((c) => [c, []]));
	const other = [];
	for (const entry of selected) {
		const cluster = clusterOf(entry);
		if (cluster && groups.has(cluster)) groups.get(cluster).push(entry);
		else other.push(entry);
	}
	return {
		groups,
		other
	};
}
/** Only include fields that actually have data — never invent values. */
function schoolLines(entry) {
	const s = entry.school;
	const meta = entry.meta;
	const combination = meta?.combination_code && meta.combination_name ? `${meta.combination_code} — ${meta.combination_name}` : meta?.combination_code ?? meta?.combination_name ?? null;
	return [
		{
			label: "County",
			value: titleCase(s.county)
		},
		{
			label: "Sub-county",
			value: titleCase(s.sub_county)
		},
		{
			label: "Gender",
			value: titleCase(s.gender)
		},
		{
			label: "Accommodation",
			value: titleCase(s.accommodation)
		},
		{
			label: "Institution type",
			value: titleCase(s.institution_type)
		},
		{
			label: "KNEC code",
			value: s.knec_code ?? ""
		},
		{
			label: "Selected combination",
			value: combination ?? ""
		}
	].filter((l) => l.value.trim().length > 0);
}
/**
* Modular report builder: Pathway → Track → Combination, then one section per
* cluster in fixed C1 → C4 order. A cluster section only appears when the
* student has selected schools in that cluster.
*/
function buildSelectionReport(selected, ctx) {
	const doc = new import_jspdf_node_min.jsPDF({
		unit: "pt",
		format: "a4"
	});
	const pageWidth = doc.internal.pageSize.getWidth();
	const pageHeight = doc.internal.pageSize.getHeight();
	const margin = 48;
	let y = margin;
	const ensureSpace = (needed) => {
		if (y + needed > pageHeight - margin) {
			doc.addPage();
			y = margin;
		}
	};
	doc.setFillColor(23, 78, 166);
	doc.rect(0, 0, pageWidth, 84, "F");
	doc.setTextColor(255, 255, 255);
	doc.setFont("helvetica", "bold");
	doc.setFontSize(20);
	doc.text("Kenya School Finder", margin, 44);
	doc.setFont("helvetica", "normal");
	doc.setFontSize(11);
	doc.text("School selection report", margin, 64);
	doc.setFontSize(10);
	doc.text(`Generated ${(/* @__PURE__ */ new Date()).toLocaleDateString("en-GB", {
		day: "numeric",
		month: "long",
		year: "numeric"
	})}`, pageWidth - margin, 64, { align: "right" });
	doc.setTextColor(20, 24, 33);
	y = 116;
	const resolved = resolveContext(selected, ctx);
	const ctxLines = [
		{
			label: "Pathway",
			value: titleCase(resolved.pathway)
		},
		{
			label: "Track",
			value: titleCase(resolved.track)
		},
		{
			label: "Subject combination",
			value: resolved.combinationCode ?? ""
		},
		{
			label: "Combination subjects",
			value: resolved.combinationName ?? ""
		}
	].filter((l) => l.value.trim().length > 0);
	if (ctxLines.length > 0) {
		doc.setFont("helvetica", "bold");
		doc.setFontSize(13);
		doc.text("Your pathway selection", margin, y);
		y += 18;
		doc.setFont("helvetica", "normal");
		doc.setFontSize(10.5);
		ctxLines.forEach((line) => {
			ensureSpace(16);
			doc.text(`${line.label}: ${line.value}`, margin, y);
			y += 15;
		});
		y += 10;
	}
	const renderSchool = (entry, index) => {
		const lines = schoolLines(entry);
		ensureSpace(34 + lines.length * 14);
		doc.setFillColor(241, 245, 251);
		doc.rect(margin, y - 12, pageWidth - margin * 2, 22, "F");
		doc.setFont("helvetica", "bold");
		doc.setFontSize(11.5);
		const title = `${index + 1}. ${titleCase(entry.school.name) || "Unnamed school"}`;
		doc.text(doc.splitTextToSize(title, pageWidth - margin * 2 - 16)[0] ?? title, 56, y + 3);
		y += 26;
		doc.setFont("helvetica", "normal");
		doc.setFontSize(10);
		lines.forEach((line) => {
			ensureSpace(14);
			doc.text(`${line.label}: ${line.value}`, 56, y);
			y += 14;
		});
		y += 12;
	};
	const renderSection = (heading, entries) => {
		if (entries.length === 0) return;
		ensureSpace(40);
		doc.setFont("helvetica", "bold");
		doc.setFontSize(13);
		doc.text(heading, margin, y);
		doc.setDrawColor(23, 78, 166);
		doc.setLineWidth(1.5);
		doc.line(margin, y + 6, 168, y + 6);
		y += 26;
		entries.forEach(renderSchool);
	};
	const { groups, other } = groupByCluster(selected);
	CLUSTER_ORDER$1.forEach((cluster) => {
		const entries = groups.get(cluster) ?? [];
		renderSection(`${cluster} schools (${entries.length})`, entries);
	});
	renderSection(`Other schools (${other.length})`, other);
	const pages = doc.getNumberOfPages();
	for (let p = 1; p <= pages; p += 1) {
		doc.setPage(p);
		doc.setFont("helvetica", "normal");
		doc.setFontSize(8.5);
		doc.setTextColor(120, 127, 140);
		doc.text("Kenya School Finder — informational report. Government Grade 10 selection rules are still being finalised.", margin, pageHeight - 24);
		doc.text(`Page ${p} of ${pages}`, pageWidth - margin, pageHeight - 24, { align: "right" });
	}
	return doc;
}
function downloadSelectionReport(selected, ctx) {
	buildSelectionReport(selected, ctx).save(`kenya-school-finder-selection-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.pdf`);
}
var Dialog = Dialog$1;
var DialogPortal = DialogPortal$1;
var DialogOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay$1, {
	ref,
	className: cn("fixed inset-0 z-50 bg-black/80  data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props
}));
DialogOverlay.displayName = DialogOverlay$1.displayName;
var DialogContent = import_react.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
	ref,
	className: cn("fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 sm:rounded-lg", className),
	...props,
	children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Close"
		})]
	})]
})] }));
DialogContent.displayName = DialogContent$1.displayName;
var DialogHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-1.5 text-center sm:text-left", className),
	...props
});
DialogHeader.displayName = "DialogHeader";
var DialogFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
DialogFooter.displayName = "DialogFooter";
var DialogTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
	ref,
	className: cn("text-lg font-semibold leading-none tracking-tight", className),
	...props
}));
DialogTitle.displayName = DialogTitle$1.displayName;
var DialogDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
DialogDescription.displayName = DialogDescription$1.displayName;
var CLUSTER_ORDER = [
	"C1",
	"C2",
	"C3",
	"C4"
];
function useGroupedSelections(entries) {
	const groups = CLUSTER_ORDER.map((cluster) => ({
		cluster,
		entries: entries.filter((e) => e.school.cluster === cluster)
	})).filter((g) => g.entries.length > 0);
	const other = entries.filter((e) => !CLUSTER_ORDER.includes(e.school.cluster ?? ""));
	if (other.length > 0) groups.push({
		cluster: "Other",
		entries: other
	});
	return groups;
}
function MySchoolsPage() {
	const { selectedSchools, unselectSchool, clearSelectedSchools, reorderSelectedSchools, pathway, track, combination, markReportDownloaded } = useSearchContext();
	const [generating, setGenerating] = (0, import_react.useState)(false);
	const handleDownload = () => {
		setGenerating(true);
		try {
			downloadSelectionReport(selectedSchools, {
				pathway,
				track,
				combinationCode: combination?.code ?? null,
				combinationName: combination?.name ?? null
			});
			markReportDownloaded();
			toast.success("Report downloaded", { description: "Your school selection PDF has been saved." });
		} catch {
			toast.error("Couldn't generate the report", { description: "Please try again." });
		} finally {
			setGenerating(false);
		}
	};
	const groups = useGroupedSelections(selectedSchools);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
				children: "Your shortlist"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl font-bold sm:text-4xl",
				children: "My selected schools"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-2xl text-muted-foreground",
				children: "Schools you select are kept here on this device. Selection rules for Grade 10 placement are still being finalised by the government, so this list is a personal shortlist — not an official application."
			}),
			selectedSchools.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					title: "No schools selected yet",
					description: "Open a school profile or use the search page, then choose 'Select school' to build your shortlist.",
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListChecks, {
						className: "size-6",
						"aria-hidden": "true"
					}),
					action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/search",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Search schools"]
						})
					})
				})
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				(pathway || track || combination) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "surface-card mt-6 flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground",
						children: "Your selection"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 flex flex-wrap items-center gap-2",
						children: [
							pathway && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-primary-soft px-3 py-1 text-sm font-semibold text-primary",
								children: titleCase(pathway)
							}),
							pathway && track && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
								className: "size-4 shrink-0 text-muted-foreground",
								"aria-hidden": "true"
							}),
							track && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground",
								children: titleCase(track)
							}),
							(pathway || track) && combination && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {
								className: "size-4 shrink-0 text-muted-foreground",
								"aria-hidden": "true"
							}),
							combination && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-success-soft px-3 py-1 text-sm font-semibold text-success",
								children: combination.name
							})
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted-foreground",
						children: [
							selectedSchools.length,
							" of ",
							8,
							" selected"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap items-center gap-3",
					children: [
						!pathway && !track && !combination && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-sm text-muted-foreground",
							children: [
								selectedSchools.length,
								" of ",
								8,
								" selected"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: handleDownload,
							disabled: generating,
							className: "h-11 rounded-xl px-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, {
								className: "size-4",
								"aria-hidden": "true"
							}), generating ? "Preparing…" : "Download PDF report"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumButton, {
							feature: "Enhanced PDF reports",
							children: "Enhanced report"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "ghost",
							className: "h-11",
							onClick: () => {
								clearSelectedSchools();
								toast.success("Selection cleared");
							},
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Clear all"]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-10 space-y-10",
					children: groups.map((group) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-xl font-bold",
							children: group.cluster
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold text-secondary-foreground",
							children: [
								group.entries.length,
								" ",
								group.entries.length === 1 ? "school" : "schools"
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
						children: group.entries.map((entry) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolCard, {
							entry,
							onRemove: () => {
								unselectSchool(entry.school.school_id);
								toast.success("Removed from your schools");
							}
						}, entry.school.school_id))
					})] }, group.cluster))
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(JourneySummary, { className: "mt-12" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumPromo, { className: "mt-12" })
		]
	});
}
function SchoolCard({ entry, onRemove }) {
	const { selectedSchools, reorderSelectedSchools, markSchoolExplored } = useSearchContext();
	const [detailOpen, setDetailOpen] = (0, import_react.useState)(false);
	const openDetail = () => {
		markSchoolExplored(entry.school.school_id);
		setDetailOpen(true);
	};
	const globalIndex = selectedSchools.findIndex((s) => s.school.school_id === entry.school.school_id);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "surface-card group flex cursor-pointer flex-col gap-3 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]",
		onClick: openDetail,
		role: "button",
		tabIndex: 0,
		onKeyDown: (e) => {
			if (e.key === "Enter" || e.key === " ") {
				e.preventDefault();
				openDetail();
			}
		},
		"aria-label": `View details for ${titleCase(entry.school.name)}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-start justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "font-display text-base font-bold leading-snug",
					children: titleCase(entry.school.name)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "shrink-0 rounded-full bg-primary-soft px-2 py-0.5 text-xs font-bold text-primary",
					children: entry.school.cluster
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-1.5 text-sm text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, {
					className: "size-4 shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "truncate",
					children: [titleCase(entry.school.county), titleCase(entry.school.sub_county)].filter(Boolean).join(" · ")
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-auto flex items-center justify-end gap-1 border-t border-border pt-2 opacity-60 transition-opacity group-hover:opacity-100 focus-within:opacity-100",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						className: "size-8",
						"aria-label": `Move ${titleCase(entry.school.name)} up`,
						disabled: globalIndex <= 0,
						onClick: (e) => {
							e.stopPropagation();
							reorderSelectedSchools(globalIndex, globalIndex - 1);
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, {
							className: "size-4",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						className: "size-8",
						"aria-label": `Move ${titleCase(entry.school.name)} down`,
						disabled: globalIndex < 0 || globalIndex >= selectedSchools.length - 1,
						onClick: (e) => {
							e.stopPropagation();
							reorderSelectedSchools(globalIndex, globalIndex + 1);
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, {
							className: "size-4",
							"aria-hidden": "true"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						className: "size-8 text-destructive hover:text-destructive",
						"aria-label": `Remove ${titleCase(entry.school.name)} from selection`,
						onClick: (e) => {
							e.stopPropagation();
							onRemove();
						},
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
							className: "size-4",
							"aria-hidden": "true"
						})
					})
				]
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolDetailDialog, {
		entry,
		open: detailOpen,
		onOpenChange: setDetailOpen
	})] });
}
function SchoolDetailDialog({ entry, open, onOpenChange }) {
	const { unselectSchool } = useSearchContext();
	const { school, meta } = entry;
	const detailRows = [
		{
			label: "County",
			value: titleCase(school.county)
		},
		{
			label: "Sub-county",
			value: titleCase(school.sub_county)
		},
		{
			label: "Gender",
			value: titleCase(school.gender)
		},
		{
			label: "Accommodation",
			value: titleCase(school.accommodation)
		},
		{
			label: "Institution type",
			value: titleCase(school.institution_type)
		},
		{
			label: "KNEC code",
			value: school.knec_code
		},
		{
			label: "Cluster",
			value: school.cluster
		},
		{
			label: "Disability type",
			value: titleCase(school.disability_type)
		}
	].filter((row) => row.value);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-lg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "font-display text-xl font-bold",
					children: titleCase(school.name)
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogDescription, { children: [
					school.cluster,
					" · ",
					" ",
					[titleCase(school.county), titleCase(school.sub_county)].filter(Boolean).join(" · ")
				] })] }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground",
						children: "Your selected pathway / track / combination"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-2 space-y-2 rounded-xl bg-secondary p-4 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Pathway"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-right font-medium",
									children: titleCase(meta?.pathway) || "—"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Track"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-right font-medium",
									children: titleCase(meta?.track) || "—"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-muted-foreground",
									children: "Combination"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-right font-medium",
									children: meta?.combination_name || meta?.combination_code || "—"
								})]
							})
						]
					})] }), detailRows.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground",
						children: "School information"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-2 grid grid-cols-1 gap-2 text-sm sm:grid-cols-2",
						children: detailRows.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-xl bg-muted p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: row.label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-0.5 font-medium",
								children: row.value
							})]
						}, row.label))
					})] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						asChild: true,
						className: "rounded-xl",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/schools/$schoolId",
							params: { schoolId: school.school_id },
							children: "View full profile"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "destructive",
						className: "rounded-xl",
						onClick: () => {
							unselectSchool(school.school_id);
							onOpenChange(false);
							toast.success("Removed from your schools");
						},
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {
							className: "size-4",
							"aria-hidden": "true"
						}), "Remove from selection"]
					})]
				})
			]
		})
	});
}
//#endregion
export { MySchoolsPage as component };
