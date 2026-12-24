import { useMemo } from "react";
import { useSearchContext, MAX_SELECTED_SCHOOLS } from "@/context/SearchContext";
import {
  evaluateQuests,
  levelForXp,
  type JourneySnapshot,
} from "@/lib/quests";

/**
 * Derives School Journey quest progress from the student's real data:
 * wizard choices, selected schools, explored school details and the PDF report.
 */
export function useJourney() {
  const { pathway, track, combination, selectedSchools, journey } = useSearchContext();

  return useMemo(() => {
    const explored = new Set(journey.exploredSchoolIds);
    const snapshot: JourneySnapshot = {
      hasPathway: Boolean(pathway),
      hasTrack: Boolean(track),
      hasCombination: Boolean(combination),
      selectedCount: selectedSchools.length,
      maxSchools: MAX_SELECTED_SCHOOLS,
      exploredSelectedCount: selectedSchools.filter((s) => explored.has(s.school.school_id)).length,
      exploredCount: explored.size,
      funFactsSeen: journey.funFactsSeen.length,
      reportDownloaded: journey.reportDownloaded,
    };

    const result = evaluateQuests(snapshot);
    return {
      snapshot,
      ...result,
      level: levelForXp(result.xp),
      celebratedQuestIds: journey.celebratedQuestIds,
    };
  }, [pathway, track, combination, selectedSchools, journey]);
}
