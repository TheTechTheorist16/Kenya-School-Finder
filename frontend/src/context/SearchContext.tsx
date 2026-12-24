import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Combination, School, SearchFilters } from "@/services/api";

export type WizardStep = 1 | 2 | 3 | 4;

export type CompareSchool = {
  school_id: string;
  name: string;
};

/**
 * Extra context captured at the moment a school is selected. Kept open-ended so
 * future government Grade 10 rules (ordered choices, C1–C4 quotas, choice
 * limits) can be layered on without reworking storage.
 */
export type SelectionMeta = {
  pathway?: string | null;
  track?: string | null;
  combination_code?: string | null;
  combination_name?: string | null;
  /** School cluster (C1–C4) captured at selection time so reports stay accurate. */
  cluster?: string | null;
};

export type SelectedSchool = {
  school: School;
  selected_at: string;
  meta?: SelectionMeta;
};

/** Soft cap; the real rule is not finalised yet, so this is intentionally loose. */
export const MAX_SELECTED_SCHOOLS = 8;

type SearchContextValue = {
  pathway: string | null;
  track: string | null;
  combination: Combination | null;
  filters: SearchFilters;
  step: WizardStep;
  favorites: School[];
  compare: School[];
  selectedSchools: SelectedSchool[];
  selectPathway: (pathway: string) => void;
  selectTrack: (track: string) => void;
  selectCombination: (combination: Combination) => void;
  setFilters: (filters: SearchFilters) => void;
  resetFilters: () => void;
  goToStep: (step: WizardStep) => void;
  resetWizard: () => void;
  toggleFavorite: (school: School) => void;
  isFavorite: (schoolId: string) => boolean;
  toggleCompare: (school: School) => void;
  removeFromCompare: (schoolId: string) => void;
  clearCompare: () => void;
  isComparing: (schoolId: string) => boolean;
  selectSchool: (school: School, meta?: SelectionMeta) => boolean;
  unselectSchool: (schoolId: string) => void;
  toggleSelectSchool: (school: School, meta?: SelectionMeta) => boolean;
  isSelected: (schoolId: string) => boolean;
  clearSelectedSchools: () => void;
  reorderSelectedSchools: (from: number, to: number) => void;
  /** School Journey (quests) — read-only tracking of actions the student already took. */
  journey: JourneyState;
  markSchoolExplored: (schoolId: string) => void;
  markFunFactSeen: (factId: string) => void;
  markReportDownloaded: () => void;
  markQuestsCelebrated: (questIds: string[]) => void;
};

/** Tracking data for the gamified School Journey. Never drives school selection. */
export type JourneyState = {
  exploredSchoolIds: string[];
  funFactsSeen: string[];
  reportDownloaded: boolean;
  celebratedQuestIds: string[];
};

const EMPTY_JOURNEY: JourneyState = {
  exploredSchoolIds: [],
  funFactsSeen: [],
  reportDownloaded: false,
  celebratedQuestIds: [],
};

const SearchContext = createContext<SearchContextValue | null>(null);

const STORAGE_KEYS = {
  favorites: "ksf.favorites",
  compare: "ksf.compare",
  selection: "ksf.selection",
  selectedSchools: "ksf.selectedSchools",
  journey: "ksf.journey",
};

export const MAX_COMPARE = 4;

function readStorage<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable — ignore */
  }
}

export function SearchProvider({ children }: { children: ReactNode }) {
  const [pathway, setPathway] = useState<string | null>(null);
  const [track, setTrack] = useState<string | null>(null);
  const [combination, setCombination] = useState<Combination | null>(null);
  const [filters, setFiltersState] = useState<SearchFilters>({});
  const [step, setStep] = useState<WizardStep>(1);
  const [favorites, setFavorites] = useState<School[]>([]);
  const [compare, setCompare] = useState<School[]>([]);
  const [selectedSchools, setSelectedSchools] = useState<SelectedSchool[]>([]);
  const [journey, setJourney] = useState<JourneyState>(EMPTY_JOURNEY);
  const [hydrated, setHydrated] = useState(false);

  // Hydrate after mount so SSR markup and client markup match.
  useEffect(() => {
    setFavorites(readStorage<School[]>(STORAGE_KEYS.favorites, []));
    setCompare(readStorage<School[]>(STORAGE_KEYS.compare, []));
    setSelectedSchools(readStorage<SelectedSchool[]>(STORAGE_KEYS.selectedSchools, []));
    setJourney({ ...EMPTY_JOURNEY, ...readStorage<Partial<JourneyState>>(STORAGE_KEYS.journey, {}) });
    const saved = readStorage<{
      pathway: string | null;
      track: string | null;
      combination: Combination | null;
      filters: SearchFilters;
      step: WizardStep;
    } | null>(STORAGE_KEYS.selection, null);
    if (saved) {
      setPathway(saved.pathway ?? null);
      setTrack(saved.track ?? null);
      setCombination(saved.combination ?? null);
      setFiltersState(saved.filters ?? {});
      setStep(saved.step ?? 1);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) writeStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites, hydrated]);

  useEffect(() => {
    if (hydrated) writeStorage(STORAGE_KEYS.compare, compare);
  }, [compare, hydrated]);

  useEffect(() => {
    if (hydrated) writeStorage(STORAGE_KEYS.selection, { pathway, track, combination, filters, step });
  }, [pathway, track, combination, filters, step, hydrated]);

  useEffect(() => {
    if (hydrated) writeStorage(STORAGE_KEYS.selectedSchools, selectedSchools);
  }, [selectedSchools, hydrated]);

  useEffect(() => {
    if (hydrated) writeStorage(STORAGE_KEYS.journey, journey);
  }, [journey, hydrated]);

  const selectPathway = useCallback((next: string) => {
    setPathway((current) => {
      if (current !== next) {
        setTrack(null);
        setCombination(null);
      }
      return next;
    });
    setStep(2);
  }, []);

  const selectTrack = useCallback((next: string) => {
    setTrack((current) => {
      if (current !== next) setCombination(null);
      return next;
    });
    setStep(3);
  }, []);

  const selectCombination = useCallback((next: Combination) => {
    setCombination(next);
    setStep(4);
  }, []);

  const setFilters = useCallback((next: SearchFilters) => setFiltersState(next), []);
  const resetFilters = useCallback(() => setFiltersState({}), []);

  const goToStep = useCallback((next: WizardStep) => setStep(next), []);

  const resetWizard = useCallback(() => {
    setPathway(null);
    setTrack(null);
    setCombination(null);
    setFiltersState({});
    setStep(1);
  }, []);

  const toggleFavorite = useCallback((school: School) => {
    setFavorites((current) =>
      current.some((s) => s.school_id === school.school_id)
        ? current.filter((s) => s.school_id !== school.school_id)
        : [...current, school],
    );
  }, []);

  const toggleCompare = useCallback((school: School) => {
    setCompare((current) => {
      if (current.some((s) => s.school_id === school.school_id)) {
        return current.filter((s) => s.school_id !== school.school_id);
      }
      if (current.length >= MAX_COMPARE) return current;
      return [...current, school];
    });
  }, []);

  const removeFromCompare = useCallback((schoolId: string) => {
    setCompare((current) => current.filter((s) => s.school_id !== schoolId));
  }, []);

  const clearCompare = useCallback(() => setCompare([]), []);

  /** Returns false when the school was already selected or the soft cap is hit. */
  const selectSchool = useCallback((school: School, meta?: SelectionMeta) => {
    let added = false;
    setSelectedSchools((current) => {
      if (current.some((s) => s.school.school_id === school.school_id)) return current;
      if (current.length >= MAX_SELECTED_SCHOOLS) return current;
      added = true;
      const entry: SelectedSchool = {
        school,
        selected_at: new Date().toISOString(),
        ...(meta ? { meta } : {}),
      };
      return [...current, entry];
    });
    return added;
  }, []);

  const unselectSchool = useCallback((schoolId: string) => {
    setSelectedSchools((current) => current.filter((s) => s.school.school_id !== schoolId));
  }, []);

  const toggleSelectSchool = useCallback(
    (school: School, meta?: SelectionMeta) => {
      const already = selectedSchools.some((s) => s.school.school_id === school.school_id);
      if (already) {
        unselectSchool(school.school_id);
        return false;
      }
      return selectSchool(school, meta);
    },
    [selectedSchools, selectSchool, unselectSchool],
  );

  const clearSelectedSchools = useCallback(() => setSelectedSchools([]), []);

  /** Order is preserved so ordered government choices can be supported later. */
  const reorderSelectedSchools = useCallback((from: number, to: number) => {
    setSelectedSchools((current) => {
      if (from < 0 || to < 0 || from >= current.length || to >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(from, 1);
      if (!moved) return current;
      next.splice(to, 0, moved);
      return next;
    });
  }, []);

  const markSchoolExplored = useCallback((schoolId: string) => {
    if (!schoolId) return;
    setJourney((current) =>
      current.exploredSchoolIds.includes(schoolId)
        ? current
        : { ...current, exploredSchoolIds: [...current.exploredSchoolIds, schoolId] },
    );
  }, []);

  const markFunFactSeen = useCallback((factId: string) => {
    setJourney((current) =>
      current.funFactsSeen.includes(factId)
        ? current
        : { ...current, funFactsSeen: [...current.funFactsSeen, factId] },
    );
  }, []);

  const markReportDownloaded = useCallback(() => {
    setJourney((current) => (current.reportDownloaded ? current : { ...current, reportDownloaded: true }));
  }, []);

  const markQuestsCelebrated = useCallback((questIds: string[]) => {
    setJourney((current) => {
      const missing = questIds.filter((id) => !current.celebratedQuestIds.includes(id));
      if (missing.length === 0) return current;
      return { ...current, celebratedQuestIds: [...current.celebratedQuestIds, ...missing] };
    });
  }, []);

  const value = useMemo<SearchContextValue>(
    () => ({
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
      isFavorite: (id: string) => favorites.some((s) => s.school_id === id),
      toggleCompare,
      removeFromCompare,
      clearCompare,
      isComparing: (id: string) => compare.some((s) => s.school_id === id),
      selectedSchools,
      selectSchool,
      unselectSchool,
      toggleSelectSchool,
      isSelected: (id: string) => selectedSchools.some((s) => s.school.school_id === id),
      clearSelectedSchools,
      reorderSelectedSchools,
      journey,
      markSchoolExplored,
      markFunFactSeen,
      markReportDownloaded,
      markQuestsCelebrated,
    }),
    [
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
      markQuestsCelebrated,
    ],
  );

  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>;
}

export function useSearchContext() {
  const ctx = useContext(SearchContext);
  if (!ctx) throw new Error("useSearchContext must be used inside SearchProvider");
  return ctx;
}
