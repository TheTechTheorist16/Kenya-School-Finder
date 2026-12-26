import axios from "axios";

/**
 * Centralized API service for the Kenya School Finder FastAPI backend.
 * Browser requests always use the same-origin proxy. SSR may use a private
 * server-side KSF_API_BASE_URL without putting that address in the client bundle.
 */
const UPSTREAM_API_URL =
  process.env["KSF_API_BASE_URL"] ?? "https://kenya-school-finder-api1.onrender.com";

/**
 * Browser requests go through the same-origin proxy at /api/public/ksf because
 * the upstream FastAPI service does not return CORS headers. Server-side calls
 * use the server-only upstream address.
 */
export const API_BASE_URL =
  typeof window === "undefined" ? UPSTREAM_API_URL : "/api/public/ksf";

export const http = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000,
  headers: { Accept: "application/json" },
});

export type SchoolStats = {
  stem: number;
  social: number;
  arts: number;
  total: number;
};

export type Combination = {
  code: string;
  name: string;
  pathway: string;
  track?: string;
};

export type School = {
  school_id: string;
  name: string;
  region?: string;
  county?: string;
  sub_county?: string;
  knec_code?: string;
  cluster?: string;
  category?: string;
  gender?: string;
  accommodation?: string;
  institution_type?: string;
  disability_type?: string;
  stats?: SchoolStats;
  matching_combinations?: Combination[];
  selected_combination?: Combination | string | null;
  match_count?: number;
  recommendation_score?: number;
};

export type SchoolDetail = School & {
  combinations?: Combination[];
};

/** Career record as served by the API's Career table. */
export type Career = {
  id: number;
  name: string;
  category: string;
  pathway?: string | null;
  track?: string | null;
  description?: string | null;
  education_level?: string | null;
  work_environment?: string | null;
  fun_fact?: string | null;
  source_url?: string | null;
  last_verified?: string | null;
  aliases?: string | null;
};

export type SearchFilters = {
  combination_code?: string | null;
  school_name?: string | null;
  county?: string | null;
  sub_county?: string | null;
  cluster?: string | null;
  gender?: string | null;
  accommodation?: string | null;
  institution_type?: string | null;
  pathway?: string | null;
  track?: string | null;
};

/** Strip empty values so we never send blank query params to the API. */
export function cleanSearchParams(params: Record<string, unknown>) {
  const cleaned: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(params)) {
    const normalized =
      key === "school_name" && typeof value === "string"
        ? value.trim().replace(/\s+/g, " ")
        : value;
    if (normalized !== undefined && normalized !== null && normalized !== "") {
      cleaned[key] = normalized;
    }
  }
  return cleaned;
}

export const api = {
  getPathways: async (): Promise<string[]> => (await http.get("/pathways")).data,

  getTracks: async (pathway: string): Promise<string[]> =>
    (await http.get("/tracks", { params: { pathway } })).data,

  getCombinations: async (track: string): Promise<Combination[]> =>
    (await http.get("/subject-combinations", { params: { track } })).data,

  getCounties: async (): Promise<string[]> => (await http.get("/counties")).data,

  getSubCounties: async (county: string): Promise<string[]> =>
    (await http.get("/sub-counties", { params: { county } })).data,

  getClusters: async (): Promise<string[]> => (await http.get("/clusters")).data,

  getGenders: async (): Promise<string[]> => (await http.get("/genders")).data,

  getAccommodations: async (): Promise<string[]> => (await http.get("/accommodations")).data,

  getInstitutionTypes: async (): Promise<string[]> => (await http.get("/institution-types")).data,

  getStatistics: async (): Promise<Record<string, number>> => (await http.get("/statistics")).data,

  searchSchools: async (filters: SearchFilters): Promise<School[]> =>
    (await http.get("/search", { params: cleanSearchParams(filters) })).data,

  getSchool: async (schoolId: string): Promise<SchoolDetail> =>
    (await http.get(`/schools/${schoolId}`)).data,

  getCareers: async (): Promise<Career[]> => (await http.get("/careers/")).data,

  getCareer: async (careerId: string | number): Promise<Career> =>
    (await http.get(`/careers/${careerId}`)).data,
};

/** Human readable message for a failed request. */
export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === "ECONNABORTED") {
      return "The request timed out. The schools service may be waking up — please try again.";
    }
    if (!error.response) {
      return "We couldn't reach the schools service. Check your connection and try again.";
    }
    if (error.response.status === 404) return "We couldn't find that information.";
    return `The schools service returned an error (${error.response.status}).`;
  }
  return "Something went wrong while loading data.";
}
