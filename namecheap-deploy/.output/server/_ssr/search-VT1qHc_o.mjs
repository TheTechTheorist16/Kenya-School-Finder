import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { t as Button } from "./button-BpE9Czok.mjs";
import { m as School, p as Search, t as X } from "../_libs/lucide-react.mjs";
import { r as PremiumPromo } from "./Premium-DWPJEgWw.mjs";
import { n as titleCase } from "./format-RvOB5-fl.mjs";
import { n as api, r as apiErrorMessage } from "./skeleton-CqZWWrK7.mjs";
import { n as ErrorState, t as EmptyState } from "./States-C3Ig7Uzm.mjs";
import { o as keepPreviousData } from "../_libs/tanstack__query-core.mjs";
import { t as useQuery } from "../_libs/tanstack__react-query.mjs";
import { n as Label, t as Input } from "./label-CwWTNQoo.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-DxHg2FK2.mjs";
import { t as SchoolCard } from "./SchoolCard-BpPd8FbB.mjs";
import { t as SchoolCardSkeletonGrid } from "./SchoolCardSkeleton-PflRVMW4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/search-VT1qHc_o.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ALL = "__all__";
var CLUSTERS = [
	"C1",
	"C2",
	"C3",
	"C4",
	"PR"
];
var PAGE_SIZE = 24;
function normalizeOptions(values) {
	const seen = /* @__PURE__ */ new Map();
	(values ?? []).forEach((v) => {
		const key = v.trim().toUpperCase();
		if (key && !seen.has(key)) seen.set(key, v.trim());
	});
	return Array.from(seen.values());
}
function SearchPage() {
	const [name, setName] = (0, import_react.useState)("");
	const [submittedName, setSubmittedName] = (0, import_react.useState)("");
	const [county, setCounty] = (0, import_react.useState)(null);
	const [gender, setGender] = (0, import_react.useState)(null);
	const [cluster, setCluster] = (0, import_react.useState)(null);
	const [accommodation, setAccommodation] = (0, import_react.useState)(null);
	const [pathway, setPathway] = (0, import_react.useState)(null);
	const [track, setTrack] = (0, import_react.useState)(null);
	const [visible, setVisible] = (0, import_react.useState)(PAGE_SIZE);
	const counties = useQuery({
		queryKey: ["counties"],
		queryFn: api.getCounties,
		staleTime: Infinity
	});
	const genders = useQuery({
		queryKey: ["genders"],
		queryFn: api.getGenders,
		staleTime: Infinity
	});
	const clustersQuery = useQuery({
		queryKey: ["clusters"],
		queryFn: api.getClusters,
		staleTime: Infinity
	});
	const accommodations = useQuery({
		queryKey: ["accommodations"],
		queryFn: api.getAccommodations,
		staleTime: Infinity
	});
	const pathways = useQuery({
		queryKey: ["pathways"],
		queryFn: api.getPathways,
		staleTime: Infinity
	});
	const tracks = useQuery({
		queryKey: ["search-tracks", pathway],
		queryFn: () => api.getTracks(pathway ?? ""),
		enabled: Boolean(pathway),
		staleTime: Infinity
	});
	const clusterOptions = (0, import_react.useMemo)(() => {
		const fromApi = normalizeOptions(clustersQuery.data).filter((c) => /^(?:C[1-4]|PR)$/i.test(c));
		return fromApi.length > 0 ? fromApi : CLUSTERS;
	}, [clustersQuery.data]);
	const params = (0, import_react.useMemo)(() => ({
		school_name: submittedName.trim() || null,
		county,
		gender,
		cluster,
		accommodation,
		pathway,
		track
	}), [
		submittedName,
		county,
		gender,
		cluster,
		accommodation,
		pathway,
		track
	]);
	const hasCriteria = Boolean(params.school_name || county || gender || cluster || accommodation || pathway || track);
	const results = useQuery({
		queryKey: ["school-search", params],
		queryFn: () => api.searchSchools(params),
		enabled: hasCriteria,
		staleTime: 300 * 1e3,
		placeholderData: keepPreviousData
	});
	const schools = (0, import_react.useMemo)(() => [...results.data ?? []].sort((a, b) => (a.name ?? "").localeCompare(b.name ?? "")), [results.data]);
	const reset = () => {
		setName("");
		setSubmittedName("");
		setCounty(null);
		setGender(null);
		setCluster(null);
		setAccommodation(null);
		setPathway(null);
		setTrack(null);
		setVisible(PAGE_SIZE);
	};
	const activeCount = [
		params.school_name,
		county,
		gender,
		cluster,
		accommodation,
		pathway,
		track
	].filter(Boolean).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-semibold uppercase tracking-[0.2em] text-primary",
				children: "Direct search"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-3 font-display text-3xl font-bold sm:text-4xl",
				children: "Search schools"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-2xl text-muted-foreground",
				children: "Look up a school by name, or filter by county, pathway, track, gender, accommodation and cluster. Combine filters to narrow the list. The pathway wizard on the homepage still works exactly as before."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "surface-card mt-8 p-5",
				onSubmit: (e) => {
					e.preventDefault();
					setSubmittedName(name);
					setVisible(PAGE_SIZE);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-4 sm:grid-cols-2 xl:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
							htmlFor: "search-name",
							className: "mb-1.5 block text-sm font-medium",
							children: "School name"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground",
								"aria-hidden": "true"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
								id: "search-name",
								value: name,
								onChange: (e) => setName(e.target.value),
								placeholder: "e.g. Alliance, Kenya High, St Mary",
								className: "h-11 rounded-xl pl-9"
							})]
						})] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSelect, {
							id: "search-county",
							label: "County",
							value: county,
							options: normalizeOptions(counties.data),
							onChange: (v) => {
								setCounty(v);
								setVisible(PAGE_SIZE);
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSelect, {
							id: "search-gender",
							label: "Gender",
							value: gender,
							options: normalizeOptions(genders.data),
							onChange: (v) => {
								setGender(v);
								setVisible(PAGE_SIZE);
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSelect, {
							id: "search-cluster",
							label: "Cluster",
							value: cluster,
							options: clusterOptions,
							transform: (v) => v.toUpperCase(),
							onChange: (v) => {
								setCluster(v);
								setVisible(PAGE_SIZE);
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSelect, {
							id: "search-accommodation",
							label: "Accommodation",
							value: accommodation,
							options: normalizeOptions(accommodations.data),
							onChange: (v) => {
								setAccommodation(v);
								setVisible(PAGE_SIZE);
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSelect, {
							id: "search-pathway",
							label: "Pathway",
							value: pathway,
							options: normalizeOptions(pathways.data),
							onChange: (v) => {
								setPathway(v);
								setTrack(null);
								setVisible(PAGE_SIZE);
							}
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchSelect, {
							id: "search-track",
							label: "Track",
							value: track,
							options: normalizeOptions(tracks.data),
							disabled: !pathway || tracks.isPending,
							onChange: (v) => {
								setTrack(v);
								setVisible(PAGE_SIZE);
							}
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "submit",
							className: "h-11 rounded-xl px-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Search"]
						}),
						activeCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							type: "button",
							variant: "ghost",
							onClick: reset,
							className: "h-11",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {
								className: "size-4",
								"aria-hidden": "true"
							}), "Clear all"]
						}),
						activeCount > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground",
							children: [activeCount, " filter(s) applied"]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-8",
				children: !hasCriteria ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					title: "Start your search",
					description: "Type part of a school name or choose a county, pathway, track, gender, accommodation or cluster to find matching schools.",
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {
						className: "size-6",
						"aria-hidden": "true"
					})
				}) : results.isError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ErrorState, {
					message: apiErrorMessage(results.error),
					onRetry: () => results.refetch()
				}) : results.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolCardSkeletonGrid, {}) : schools.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyState, {
					title: "No schools match",
					description: "No schools match this combination of filters. Try a shorter name or clear one of the filters.",
					icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(School, {
						className: "size-6",
						"aria-hidden": "true"
					}),
					action: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: reset,
						children: "Clear filters"
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mb-4 text-sm text-muted-foreground",
						role: "status",
						children: [
							schools.length,
							" school",
							schools.length === 1 ? "" : "s",
							" found"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3",
						children: schools.slice(0, visible).map((school) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SchoolCard, { school }, school.school_id))
					}),
					visible < schools.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-8 flex justify-center",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							onClick: () => setVisible((v) => v + PAGE_SIZE),
							children: [
								"Show more (",
								schools.length - visible,
								" left)"
							]
						})
					})
				] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PremiumPromo, { className: "mt-12" })
		]
	});
}
function SearchSelect({ id, label, value, options, onChange, disabled = false, transform = titleCase }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Label, {
		htmlFor: id,
		className: "mb-1.5 block text-sm font-medium",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
		value: value ?? ALL,
		onValueChange: (v) => onChange(v === ALL ? null : v),
		disabled,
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
export { SearchPage as component };
