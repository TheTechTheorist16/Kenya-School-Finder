import { Check, ChevronRight } from "lucide-react";
import { useSearchContext, type WizardStep } from "@/context/SearchContext";
import { cn } from "@/lib/utils";
import { pathwayLabel } from "@/lib/pathways";
import { titleCase } from "@/lib/format";

const STEPS: { id: WizardStep; label: string }[] = [
  { id: 1, label: "Pathway" },
  { id: 2, label: "Track" },
  { id: 3, label: "Subject combination" },
  { id: 4, label: "Schools" },
];

export function StepProgress() {
  const { step, goToStep, pathway, track, combination } = useSearchContext();

  const values: Record<WizardStep, string> = {
    1: pathwayLabel(pathway) || "Not selected",
    2: titleCase(track) || "Not selected",
    3: combination ? combination.code : "Not selected",
    4: combination ? "Ready" : "Locked",
  };

  const unlocked: Record<WizardStep, boolean> = {
    1: true,
    2: Boolean(pathway),
    3: Boolean(track),
    4: Boolean(combination),
  };

  return (
    <nav aria-label="Progress" className="surface-card p-2 sm:p-3">
      <ol className="flex snap-x gap-2 overflow-x-auto sm:grid sm:grid-cols-4 sm:overflow-visible">
        {STEPS.map((s, index) => {
          const isCurrent = step === s.id;
          const isDone = s.id < step && unlocked[s.id];
          return (
            <li key={s.id} className="min-w-[9.5rem] flex-1 snap-start">
              <button
                type="button"
                onClick={() => unlocked[s.id] && goToStep(s.id)}
                disabled={!unlocked[s.id]}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all",
                  isCurrent
                    ? "bg-primary-soft ring-2 ring-primary/50"
                    : "hover:bg-accent disabled:cursor-not-allowed disabled:opacity-55",
                )}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-lg text-xs font-bold",
                    isDone
                      ? "bg-success text-success-foreground"
                      : isCurrent
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground",
                  )}
                >
                  {isDone ? <Check className="size-4" aria-hidden="true" /> : s.id}
                </span>
                <span className="min-w-0">
                  <span className="block text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                    Step {s.id}
                  </span>
                  <span className="block truncate text-sm font-semibold">{s.label}</span>
                  <span className="block truncate text-xs text-muted-foreground">{values[s.id]}</span>
                </span>
                {index < STEPS.length - 1 && (
                  <ChevronRight
                    className="ml-auto hidden size-4 text-muted-foreground lg:block"
                    aria-hidden="true"
                  />
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
