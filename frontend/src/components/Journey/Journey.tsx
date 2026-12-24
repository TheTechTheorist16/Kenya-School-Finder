import { Check, Lock, Sparkles, Star, Trophy } from "lucide-react";
import { useEffect, useRef } from "react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { useSearchContext } from "@/context/SearchContext";
import { useJourney } from "@/hooks/use-journey";
import { FUN_FACTS, LEVELS, type EvaluatedQuest } from "@/lib/quests";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * Fires a subtle celebration toast the first time each quest is completed.
 * Mounted once at the app root so it works wherever the student is.
 */
export function JourneyCelebrations() {
  const { markQuestsCelebrated } = useSearchContext();
  const { completedIds, celebratedQuestIds, main, bonus, level } = useJourney();
  const seededRef = useRef(false);

  useEffect(() => {
    const fresh = completedIds.filter((id) => !celebratedQuestIds.includes(id));
    if (fresh.length === 0) return;

    // First run on a device with existing progress: record silently, no toasts.
    if (!seededRef.current && celebratedQuestIds.length === 0 && completedIds.length > 1) {
      seededRef.current = true;
      markQuestsCelebrated(completedIds);
      return;
    }
    seededRef.current = true;

    const all = [...main, ...bonus];
    fresh.forEach((id) => {
      const quest = all.find((q) => q.id === id);
      if (!quest) return;
      toast.success(`Quest complete — ${quest.title}`, {
        description: `+${quest.xp} XP · ${level.current.name}`,
        icon: <Sparkles className="size-4 text-primary" aria-hidden="true" />,
      });
    });
    markQuestsCelebrated(fresh);
  }, [completedIds, celebratedQuestIds, main, bonus, level, markQuestsCelebrated]);

  return null;
}

export function LevelProgress({ className }: { className?: string }) {
  const { xp, totalXp, level, completedIds } = useJourney();

  return (
    <div className={cn("surface-card p-5 sm:p-6", className)}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-[var(--shadow-glow)]">
            <Trophy className="size-6" aria-hidden="true" />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Level {level.index + 1}
            </p>
            <p className="font-display text-xl font-bold">{level.current.name}</p>
            <p className="text-sm text-muted-foreground">{level.current.blurb}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-display text-2xl font-bold text-primary">{xp} XP</p>
          <p className="text-xs text-muted-foreground">
            {completedIds.length} quests complete · {totalXp} XP total
          </p>
        </div>
      </div>

      <div className="mt-5">
        <div
          className="h-2.5 w-full overflow-hidden rounded-full bg-secondary"
          role="progressbar"
          aria-valuenow={level.percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Level progress"
        >
          <div
            className="h-full rounded-full bg-primary transition-[width] duration-700 ease-out"
            style={{ width: `${level.percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-muted-foreground">
          {level.next
            ? `${level.xpForNextLevel} XP to ${level.next.name}`
            : "Top level reached — your list is application ready."}
        </p>
      </div>

      <ol className="mt-5 flex flex-wrap gap-2">
        {LEVELS.map((l, i) => (
          <li
            key={l.name}
            className={cn(
              "rounded-full px-3 py-1 text-xs font-semibold",
              i < level.index && "bg-success-soft text-success",
              i === level.index && "bg-primary text-primary-foreground",
              i > level.index && "bg-secondary text-muted-foreground",
            )}
          >
            {l.name}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function QuestCard({ quest }: { quest: EvaluatedQuest }) {
  const complete = quest.status === "complete";
  const locked = quest.status === "locked";

  return (
    <li
      className={cn(
        "surface-card flex gap-3 p-4 transition-all duration-300",
        complete && "border-success/40 bg-success-soft/35 quest-pop",
        locked && "opacity-60",
        !complete && !locked && "hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]",
      )}
    >
      <span
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl",
          complete
            ? "bg-success text-success-foreground"
            : locked
              ? "bg-secondary text-muted-foreground"
              : "bg-primary-soft text-primary",
        )}
        aria-hidden="true"
      >
        {complete ? (
          <Check className="size-4" />
        ) : locked ? (
          <Lock className="size-4" />
        ) : (
          <Star className="size-4" />
        )}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-display text-sm font-bold">{quest.title}</h3>
          {quest.bonus && (
            <span className="rounded-full bg-warm-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-warm">
              Bonus
            </span>
          )}
          <span
            className={cn(
              "ml-auto shrink-0 rounded-full px-2 py-0.5 text-[11px] font-bold",
              complete ? "bg-success text-success-foreground" : "bg-secondary text-secondary-foreground",
            )}
          >
            +{quest.xp} XP
          </span>
        </div>
        <p className="mt-1 text-sm text-muted-foreground">{quest.description}</p>

        {quest.progress && quest.progress.target > 1 && (
          <div className="mt-3">
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className={cn("h-full rounded-full transition-[width] duration-500", complete ? "bg-success" : "bg-primary")}
                style={{ width: `${(quest.progress.current / quest.progress.target) * 100}%` }}
              />
            </div>
            <p className="mt-1 text-[11px] font-medium text-muted-foreground">
              {quest.progress.current} / {quest.progress.target}
            </p>
          </div>
        )}

        <p className="mt-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          {complete ? "Completed" : locked ? "Locked" : "Available now"}
        </p>
      </div>
    </li>
  );
}

export function FunFacts() {
  const { journey, markFunFactSeen } = useSearchContext();

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {FUN_FACTS.map((fact) => {
        const seen = journey.funFactsSeen.includes(fact.id);
        return (
          <li key={fact.id} className={cn("surface-card p-4", seen && "quest-pop")}>
            <h3 className="font-display text-sm font-bold">{fact.title}</h3>
            {seen ? (
              <p className="mt-2 text-sm text-muted-foreground">{fact.fact}</p>
            ) : (
              <Button
                variant="outline"
                className="mt-3 h-9 rounded-xl"
                onClick={() => markFunFactSeen(fact.id)}
              >
                <Sparkles className="size-4" aria-hidden="true" />
                Reveal fun fact
              </Button>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Compact progress strip usable on other pages. */
export function JourneySummary({ className }: { className?: string }) {
  const { xp, level, completedIds, main } = useJourney();

  return (
    <Link
      to="/journey"
      className={cn(
        "surface-card flex flex-wrap items-center gap-4 p-4 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]",
        className,
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary">
        <Trophy className="size-5" aria-hidden="true" />
      </span>
      <span className="min-w-0">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          School Journey
        </span>
        <span className="block font-display text-sm font-bold">
          {level.current.name} · {xp} XP
        </span>
      </span>
      <span className="ml-auto flex items-center gap-3">
        <span className="hidden text-xs text-muted-foreground sm:block">
          {completedIds.filter((id) => main.some((q) => q.id === id)).length} / {main.length} quests
        </span>
        <span className="h-2 w-24 overflow-hidden rounded-full bg-secondary">
          <span
            className="block h-full rounded-full bg-primary transition-[width] duration-700"
            style={{ width: `${level.percent}%` }}
          />
        </span>
      </span>
    </Link>
  );
}
