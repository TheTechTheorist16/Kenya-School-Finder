/**
 * Gamified "School Journey" quest definitions.
 *
 * Every quest is derived from data the student has ALREADY produced through the
 * normal flow (wizard choices, selected schools, explored details, downloaded
 * report). Nothing here writes to or duplicates the school-selection system.
 */

export type JourneySnapshot = {
  hasPathway: boolean;
  hasTrack: boolean;
  hasCombination: boolean;
  selectedCount: number;
  maxSchools: number;
  /** How many of the CURRENTLY selected schools have had their details opened. */
  exploredSelectedCount: number;
  /** Total distinct schools whose details have been opened. */
  exploredCount: number;
  funFactsSeen: number;
  reportDownloaded: boolean;
};

export type Quest = {
  id: string;
  title: string;
  description: string;
  xp: number;
  bonus?: boolean;
  isComplete: (s: JourneySnapshot) => boolean;
  /** Overrides the default sequential unlock rule for main quests. */
  isUnlocked?: (s: JourneySnapshot) => boolean;
  /** Progress out of a target, when the quest is countable. */
  progress?: (s: JourneySnapshot) => { current: number; target: number };
};

export const MAIN_QUESTS: Quest[] = [
  {
    id: "pathway",
    title: "Choose a pathway",
    description: "Pick the senior school pathway that fits your interests.",
    xp: 40,
    isComplete: (s) => s.hasPathway,
  },
  {
    id: "track",
    title: "Choose a track",
    description: "Narrow your pathway down to a specific track.",
    xp: 40,
    isComplete: (s) => s.hasTrack,
  },
  {
    id: "combination",
    title: "Choose a subject combination",
    description: "Lock in the three subjects you want to study.",
    xp: 60,
    isComplete: (s) => s.hasCombination,
  },
  {
    id: "first-school",
    title: "Select your first school",
    description: "Add your first school to your shortlist.",
    xp: 60,
    isComplete: (s) => s.selectedCount >= 1,
    progress: (s) => ({ current: Math.min(s.selectedCount, 1), target: 1 }),
  },
  {
    id: "four-schools",
    title: "Select 4 schools",
    description: "Build up a balanced shortlist across clusters.",
    xp: 90,
    isComplete: (s) => s.selectedCount >= 4,
    progress: (s) => ({ current: Math.min(s.selectedCount, 4), target: 4 }),
  },
  {
    id: "all-schools",
    title: "Select all 8 schools",
    description: "Fill every slot on your school list.",
    xp: 120,
    isComplete: (s) => s.selectedCount >= s.maxSchools,
    progress: (s) => ({ current: Math.min(s.selectedCount, s.maxSchools), target: s.maxSchools }),
  },
  {
    id: "explore-details",
    title: "Explore selected school details",
    description: "Open the full details of a school you selected.",
    xp: 50,
    isUnlocked: (s) => s.selectedCount >= 1,
    isComplete: (s) => s.exploredSelectedCount >= 1,
    progress: (s) => ({ current: Math.min(s.exploredSelectedCount, 1), target: 1 }),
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
      target: s.maxSchools,
    }),
  },
  {
    id: "final-list",
    title: "Complete your final school list",
    description: "Download the PDF report of your 8 selected schools.",
    xp: 150,
    isUnlocked: (s) => s.selectedCount >= s.maxSchools,
    isComplete: (s) => s.selectedCount >= s.maxSchools && s.reportDownloaded,
  },
];

export const BONUS_QUESTS: Quest[] = [
  {
    id: "bonus-explorer",
    title: "School explorer",
    description: "Open the details of 3 different schools.",
    xp: 40,
    bonus: true,
    isComplete: (s) => s.exploredCount >= 3,
    progress: (s) => ({ current: Math.min(s.exploredCount, 3), target: 3 }),
  },
  {
    id: "bonus-deep-dive",
    title: "Deep dive researcher",
    description: "Open the details of 6 different schools.",
    xp: 60,
    bonus: true,
    isComplete: (s) => s.exploredCount >= 6,
    progress: (s) => ({ current: Math.min(s.exploredCount, 6), target: 6 }),
  },
  {
    id: "bonus-fun-facts",
    title: "Fun fact collector",
    description: "Reveal 3 school fun facts.",
    xp: 40,
    bonus: true,
    isComplete: (s) => s.funFactsSeen >= 3,
    progress: (s) => ({ current: Math.min(s.funFactsSeen, 3), target: 3 }),
  },
  {
    id: "bonus-fun-facts-all",
    title: "School trivia champion",
    description: "Reveal every school fun fact.",
    xp: 60,
    bonus: true,
    isComplete: (s) => s.funFactsSeen >= FUN_FACTS.length,
    progress: (s) => ({ current: Math.min(s.funFactsSeen, FUN_FACTS.length), target: FUN_FACTS.length }),
  },
];

export const ALL_QUESTS = [...MAIN_QUESTS, ...BONUS_QUESTS];

export type QuestStatus = "complete" | "active" | "locked";

export type EvaluatedQuest = Omit<Quest, "progress"> & {
  status: QuestStatus;
  progress?: { current: number; target: number };
};

/** Main quests unlock in order; bonus quests are always available. */
export function evaluateQuests(snapshot: JourneySnapshot): {
  main: EvaluatedQuest[];
  bonus: EvaluatedQuest[];
  completedIds: string[];
  xp: number;
  totalXp: number;
} {
  const build = (quest: Quest, status: QuestStatus): EvaluatedQuest => {
    const { progress, isUnlocked: _isUnlocked, ...rest } = quest;
    return { ...rest, status, ...(progress ? { progress: progress(snapshot) } : {}) };
  };

  let previousComplete = true;
  const main = MAIN_QUESTS.map((quest) => {
    const complete = quest.isComplete(snapshot);
    const unlocked = quest.isUnlocked ? quest.isUnlocked(snapshot) : previousComplete;
    const status: QuestStatus = complete ? "complete" : unlocked ? "active" : "locked";
    previousComplete = complete;
    return build(quest, status);
  });

  const bonus = BONUS_QUESTS.map((quest) =>
    build(quest, quest.isComplete(snapshot) ? "complete" : "active"),
  );

  const completed = [...main, ...bonus].filter((q) => q.status === "complete");
  return {
    main,
    bonus,
    completedIds: completed.map((q) => q.id),
    xp: completed.reduce((sum, q) => sum + q.xp, 0),
    totalXp: ALL_QUESTS.reduce((sum, q) => sum + q.xp, 0),
  };
}

export type Level = { name: string; minXp: number; blurb: string };

export const LEVELS: Level[] = [
  { name: "Explorer", minXp: 0, blurb: "Just getting started on your journey." },
  { name: "School Scout", minXp: 120, blurb: "You know what you want to study." },
  { name: "Future Scholar", minXp: 280, blurb: "Your shortlist is taking shape." },
  { name: "School Strategist", minXp: 480, blurb: "A balanced list across clusters." },
  { name: "Application Ready", minXp: 700, blurb: "Your final school list is complete." },
];

export function levelForXp(xp: number) {
  let index = 0;
  for (let i = 0; i < LEVELS.length; i += 1) {
    const level = LEVELS[i]!;
    if (xp >= level.minXp) index = i;
  }
  const current = LEVELS[index]!;
  const next = LEVELS[index + 1] ?? null;
  const span = next ? next.minXp - current.minXp : 1;
  const into = xp - current.minXp;
  return {
    index,
    current,
    next,
    xpIntoLevel: into,
    xpForNextLevel: next ? next.minXp - xp : 0,
    percent: next ? Math.min(100, Math.round((into / span) * 100)) : 100,
  };
}

export type FunFact = { id: string; title: string; fact: string };

export const FUN_FACTS: FunFact[] = [
  {
    id: "clusters",
    title: "Why clusters exist",
    fact: "Senior schools are grouped into clusters (C1–C4). The clusters help spread applications across schools so students in every part of the country have a fair shot at a place.",
  },
  {
    id: "pathways",
    title: "Three pathways, many futures",
    fact: "Senior school is organised into STEM, Arts & Sports Science, and Social Sciences pathways — and each pathway has tracks that lead to very different careers.",
  },
  {
    id: "combinations",
    title: "Subjects come in threes",
    fact: "Instead of picking single subjects, students choose a combination of three subjects, so your combination matters more than any single subject choice.",
  },
  {
    id: "boarding",
    title: "Day, boarding — or both",
    fact: "Many Kenyan senior schools run both day and boarding streams, which is why the accommodation field on a school profile can list more than one option.",
  },
  {
    id: "knec",
    title: "Every school has a code",
    fact: "The KNEC code is a school's unique national ID. It is the safest way to confirm you are looking at the right school when two schools share a similar name.",
  },
  {
    id: "counties",
    title: "47 counties of choice",
    fact: "Schools are spread across all 47 counties and hundreds of sub-counties, so filtering by county is usually the fastest way to shorten a long results list.",
  },
];
