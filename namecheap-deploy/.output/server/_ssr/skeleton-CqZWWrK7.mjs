import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { n as cn } from "./button-BpE9Czok.mjs";
import { t as axios } from "../_libs/axios+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/skeleton-CqZWWrK7.js
var import_jsx_runtime = require_jsx_runtime();
/**
* Centralized API service for the Kenya School Finder FastAPI backend.
* Browser requests always use the same-origin proxy. SSR may use a private
* server-side KSF_API_BASE_URL without putting that address in the client bundle.
*/
var UPSTREAM_API_URL = process.env["KSF_API_BASE_URL"] ?? "https://kenya-school-finder-api1.onrender.com";
/**
* Browser requests go through the same-origin proxy at /api/public/ksf because
* the upstream FastAPI service does not return CORS headers. Server-side calls
* use the server-only upstream address.
*/
var API_BASE_URL = typeof window === "undefined" ? UPSTREAM_API_URL : "/api/public/ksf";
var http = axios.create({
	baseURL: API_BASE_URL,
	timeout: 6e4,
	headers: { Accept: "application/json" }
});
/** Strip empty values so we never send blank query params to the API. */
function cleanSearchParams(params) {
	const cleaned = {};
	for (const [key, value] of Object.entries(params)) {
		const normalized = key === "school_name" && typeof value === "string" ? value.trim().replace(/\s+/g, " ") : value;
		if (normalized !== void 0 && normalized !== null && normalized !== "") cleaned[key] = normalized;
	}
	return cleaned;
}
var api = {
	getPathways: async () => (await http.get("/pathways")).data,
	getTracks: async (pathway) => (await http.get("/tracks", { params: { pathway } })).data,
	getCombinations: async (track) => (await http.get("/subject-combinations", { params: { track } })).data,
	getCounties: async () => (await http.get("/counties")).data,
	getSubCounties: async (county) => (await http.get("/sub-counties", { params: { county } })).data,
	getClusters: async () => (await http.get("/clusters")).data,
	getGenders: async () => (await http.get("/genders")).data,
	getAccommodations: async () => (await http.get("/accommodations")).data,
	getInstitutionTypes: async () => (await http.get("/institution-types")).data,
	getStatistics: async () => (await http.get("/statistics")).data,
	searchSchools: async (filters) => (await http.get("/search", { params: cleanSearchParams(filters) })).data,
	getSchool: async (schoolId) => (await http.get(`/schools/${schoolId}`)).data,
	getCareers: async () => (await http.get("/careers/")).data,
	getCareer: async (careerId) => (await http.get(`/careers/${careerId}`)).data
};
/** Human readable message for a failed request. */
function apiErrorMessage(error) {
	if (axios.isAxiosError(error)) {
		if (error.code === "ECONNABORTED") return "The request timed out. The schools service may be waking up — please try again.";
		if (!error.response) return "We couldn't reach the schools service. Check your connection and try again.";
		if (error.response.status === 404) return "We couldn't find that information.";
		return `The schools service returned an error (${error.response.status}).`;
	}
	return "Something went wrong while loading data.";
}
function Skeleton({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: cn("animate-pulse rounded-md bg-primary/10", className),
		...props
	});
}
//#endregion
export { api as n, apiErrorMessage as r, Skeleton as t };
