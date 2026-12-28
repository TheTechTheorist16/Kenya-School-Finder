import { Link, useRouterState } from "@tanstack/react-router";
import { Sparkles } from "lucide-react";
import { useSearchContext } from "@/context/SearchContext";
import { cn } from "@/lib/utils";

export function AssistantShortcut() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { compare } = useSearchContext();

  if (pathname === "/assistant") return null;

  return (
    <Link
      to="/assistant"
      aria-label="Open AI school guide"
      className={cn(
        "fixed right-4 z-40 inline-flex items-center gap-2 rounded-full border border-primary/25 bg-card/95 px-4 py-2.5 text-sm font-semibold text-foreground shadow-[var(--shadow-lift)] backdrop-blur-xl transition-all hover:-translate-y-0.5 hover:border-primary/50 hover:bg-primary-soft hover:text-primary sm:right-6",
        compare.length > 0 ? "bottom-28 sm:bottom-20" : "bottom-5",
      )}
    >
      <Sparkles className="size-4 text-primary" aria-hidden="true" />
      <span>Ask AI</span>
    </Link>
  );
}
