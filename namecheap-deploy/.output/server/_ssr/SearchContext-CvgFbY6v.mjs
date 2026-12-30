import { o as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { o as require_jsx_runtime } from "../_libs/@radix-ui/react-collection+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SearchContext-CvgFbY6v.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var EMPTY_JOURNEY = {
	exploredSchoolIds: [],
	funFactsSeen: [],
	reportDownloaded: false,
	celebratedQuestIds: []
};
var SearchContext = (0, import_react.createContext)(null);
var STORAGE_KEYS = {
	favorites: "ksf.favorites",
	compare: "ksf.compare",
	selection: "ksf.selection",
	selectedSchools: "ksf.selectedSchools",
	journey: "ksf.journey"
};
function readStorage(key, fallback) {
	if (typeof window === "undefined") return fallback;
	try {
		const raw = window.localStorage.getItem(key);
		return raw ? JSON.parse(raw) : fallback;
	} catch {
		return fallback;
	}
}
function writeStorage(key, value) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(key, JSON.stringify(value));
	} catch {}
}
function SearchProvider({ children }) {
	const [pathway, setPathway] = (0, import_react.useState)(null);
	const [track, setTrack] = (0, import_react.useState)(null);
	const [combination, setCombination] = (0, import_react.useState)(null);
	const [filters, setFiltersState] = (0, import_react.useState)({});
	const [step, setStep] = (0, import_react.useState)(1);
	const [favorites, setFavorites] = (0, import_react.useState)([]);
	const [compare, setCompare] = (0, import_react.useState)([]);
	const [selectedSchools, setSelectedSchools] = (0, import_react.useState)([]);
	const [journey, setJourney] = (0, import_react.useState)(EMPTY_JOURNEY);
	const [hydrated, setHydrated] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setFavorites(readStorage(STORAGE_KEYS.favorites, []));
		setCompare(readStorage(STORAGE_KEYS.compare, []));
		setSelectedSchools(readStorage(STORAGE_KEYS.selectedSchools, []));
		setJourney({
			...EMPTY_JOURNEY,
			...readStorage(STORAGE_KEYS.journey, {})
		});
		const saved = readStorage(STORAGE_KEYS.selection, null);
		if (saved) {
			setPathway(saved.pathway ?? null);
			setTrack(saved.track ?? null);
			setCombination(saved.combination ?? null);
			setFiltersState(saved.filters ?? {});
			setStep(saved.step ?? 1);
		}
		setHydrated(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (hydrated) writeStorage(STORAGE_KEYS.favorites, favorites);
	}, [favorites, hydrated]);
	(0, import_react.useEffect)(() => {
		if (hydrated) writeStorage(STORAGE_KEYS.compare, compare);
	}, [compare, hydrated]);
	(0, import_react.useEffect)(() => {
		if (hydrated) writeStorage(STORAGE_KEYS.selection, {
			pathway,
			track,
			combination,
			filters,
			step
		});
	}, [
		pathway,
		track,
		combination,
		filters,
		step,
		hydrated
	]);
	(0, import_react.useEffect)(() => {
		if (hydrated) writeStorage(STORAGE_KEYS.selectedSchools, selectedSchools);
	}, [selectedSchools, hydrated]);
	(0, import_react.useEffect)(() => {
		if (hydrated) writeStorage(STORAGE_KEYS.journey, journey);
	}, [journey, hydrated]);
	const selectPathway = (0, import_react.useCallback)((next) => {
		setPathway((current) => {
			if (current !== next) {
				setTrack(null);
				setCombination(null);
			}
			return next;
		});
		setStep(2);
	}, []);
	const selectTrack = (0, import_react.useCallback)((next) => {
		setTrack((current) => {
			if (current !== next) setCombination(null);
			return next;
		});
		setStep(3);
	}, []);
	const selectCombination = (0, import_react.useCallback)((next) => {
		setCombination(next);
		setStep(4);
	}, []);
	const setFilters = (0, import_react.useCallback)((next) => setFiltersState(next), []);
	const resetFilters = (0, import_react.useCallback)(() => setFiltersState({}), []);
	const goToStep = (0, import_react.useCallback)((next) => setStep(next), []);
	const resetWizard = (0, import_react.useCallback)(() => {
		setPathway(null);
		setTrack(null);
		setCombination(null);
		setFiltersState({});
		setStep(1);
	}, []);
	const toggleFavorite = (0, import_react.useCallback)((school) => {
		setFavorites((current) => current.some((s) => s.school_id === school.school_id) ? current.filter((s) => s.school_id !== school.school_id) : [...current, school]);
	}, []);
	const toggleCompare = (0, import_react.useCallback)((school) => {
		setCompare((current) => {
			if (current.some((s) => s.school_id === school.school_id)) return current.filter((s) => s.school_id !== school.school_id);
			if (current.length >= 4) return current;
			return [...current, school];
		});
	}, []);
	const removeFromCompare = (0, import_react.useCallback)((schoolId) => {
		setCompare((current) => current.filter((s) => s.school_id !== schoolId));
	}, []);
	const clearCompare = (0, import_react.useCallback)(() => setCompare([]), []);
	/** Returns false when the school was already selected or the soft cap is hit. */
	const selectSchool = (0, import_react.useCallback)((school, meta) => {
		let added = false;
		setSelectedSchools((current) => {
			if (current.some((s) => s.school.school_id === school.school_id)) return current;
			if (current.length >= 8) return current;
			added = true;
			const entry = {
				school,
				selected_at: (/* @__PURE__ */ new Date()).toISOString(),
				...meta ? { meta } : {}
			};
			return [...current, entry];
		});
		return added;
	}, []);
	const unselectSchool = (0, import_react.useCallback)((schoolId) => {
		setSelectedSchools((current) => current.filter((s) => s.school.school_id !== schoolId));
	}, []);
	const toggleSelectSchool = (0, import_react.useCallback)((school, meta) => {
		if (selectedSchools.some((s) => s.school.school_id === school.school_id)) {
			unselectSchool(school.school_id);
			return false;
		}
		return selectSchool(school, meta);
	}, [
		selectedSchools,
		selectSchool,
		unselectSchool
	]);
	const clearSelectedSchools = (0, import_react.useCallback)(() => setSelectedSchools([]), []);
	/** Order is preserved so ordered government choices can be supported later. */
	const reorderSelectedSchools = (0, import_react.useCallback)((from, to) => {
		setSelectedSchools((current) => {
			if (from < 0 || to < 0 || from >= current.length || to >= current.length) return current;
			const next = [...current];
			const [moved] = next.splice(from, 1);
			if (!moved) return current;
			next.splice(to, 0, moved);
			return next;
		});
	}, []);
	const markSchoolExplored = (0, import_react.useCallback)((schoolId) => {
		if (!schoolId) return;
		setJourney((current) => current.exploredSchoolIds.includes(schoolId) ? current : {
			...current,
			exploredSchoolIds: [...current.exploredSchoolIds, schoolId]
		});
	}, []);
	const markFunFactSeen = (0, import_react.useCallback)((factId) => {
		setJourney((current) => current.funFactsSeen.includes(factId) ? current : {
			...current,
			funFactsSeen: [...current.funFactsSeen, factId]
		});
	}, []);
	const markReportDownloaded = (0, import_react.useCallback)(() => {
		setJourney((current) => current.reportDownloaded ? current : {
			...current,
			reportDownloaded: true
		});
	}, []);
	const markQuestsCelebrated = (0, import_react.useCallback)((questIds) => {
		setJourney((current) => {
			const missing = questIds.filter((id) => !current.celebratedQuestIds.includes(id));
			if (missing.length === 0) return current;
			return {
				...current,
				celebratedQuestIds: [...current.celebratedQuestIds, ...missing]
			};
		});
	}, []);
	const value = (0, import_react.useMemo)(() => ({
		pathway,
		track,
		combination,
		filters,
		step,
		favorites,
		compare,
		selectPathway,
		selectTrack,
		selectCombination,
		setFilters,
		resetFilters,
		goToStep,
		resetWizard,
		toggleFavorite,
		isFavorite: (id) => favorites.some((s) => s.school_id === id),
		toggleCompare,
		removeFromCompare,
		clearCompare,
		isComparing: (id) => compare.some((s) => s.school_id === id),
		selectedSchools,
		selectSchool,
		unselectSchool,
		toggleSelectSchool,
		isSelected: (id) => selectedSchools.some((s) => s.school.school_id === id),
		clearSelectedSchools,
		reorderSelectedSchools,
		journey,
		markSchoolExplored,
		markFunFactSeen,
		markReportDownloaded,
		markQuestsCelebrated
	}), [
		pathway,
		track,
		combination,
		filters,
		step,
		favorites,
		compare,
		selectPathway,
		selectTrack,
		selectCombination,
		setFilters,
		resetFilters,
		goToStep,
		resetWizard,
		toggleFavorite,
		toggleCompare,
		removeFromCompare,
		clearCompare,
		selectedSchools,
		selectSchool,
		unselectSchool,
		toggleSelectSchool,
		clearSelectedSchools,
		reorderSelectedSchools,
		journey,
		markSchoolExplored,
		markFunFactSeen,
		markReportDownloaded,
		markQuestsCelebrated
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchContext.Provider, {
		value,
		children
	});
}
function useSearchContext() {
	const ctx = (0, import_react.useContext)(SearchContext);
	if (!ctx) throw new Error("useSearchContext must be used inside SearchProvider");
	return ctx;
}
//#endregion
export { useSearchContext as n, SearchProvider as t };
