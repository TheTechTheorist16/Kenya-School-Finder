import { Link } from "@tanstack/react-router";
import { Scale, X } from "lucide-react";
import { MAX_COMPARE, useSearchContext } from "@/context/SearchContext";
import { titleCase } from "@/lib/format";
import { Button } from "@/components/ui/button";

export function CompareBar() {
  const { compare, removeFromCompare, clearCompare } = useSearchContext();
  if (compare.length === 0) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 px-4 py-3 shadow-[var(--shadow-lift)] backdrop-blur-xl"
      role="region"
      aria-label="School comparison tray"
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="hidden size-10 shrink-0 place-items-center rounded-xl bg-primary-soft text-primary sm:grid">
            <Scale className="size-5" aria-hidden="true" />
          </span>
          <ul className="flex min-w-0 flex-wrap gap-2">
            {compare.map((school) => (
              <li
                key={school.school_id}
                className="flex max-w-[15rem] items-center gap-1.5 rounded-full bg-secondary py-1 pl-3 pr-1.5 text-xs font-semibold text-secondary-foreground"
              >
                <span className="truncate">{titleCase(school.name)}</span>
                <button
                  type="button"
                  onClick={() => removeFromCompare(school.school_id)}
                  aria-label={`Remove ${titleCase(school.name)} from comparison`}
                  className="grid size-6 place-items-center rounded-full hover:bg-background"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden text-xs text-muted-foreground sm:block">
            {compare.length}/{MAX_COMPARE} selected
          </span>
          <Button variant="ghost" onClick={clearCompare} className="h-11">
            Clear
          </Button>
          <Button asChild className="h-11 flex-1 rounded-xl sm:flex-none">
            <Link to="/compare">Compare {compare.length}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
