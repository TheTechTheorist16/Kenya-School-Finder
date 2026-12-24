import { Crown, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

/**
 * Premium foundation only — no payments, subscriptions or accounts exist yet.
 * These components purely mark features that are planned to be premium later.
 */
export function PremiumBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-warm-soft px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-warm",
        className,
      )}
    >
      <Crown className="size-3" aria-hidden="true" />
      Premium
    </span>
  );
}

export function notifyPremiumComingSoon(feature: string) {
  toast("Premium feature coming soon", {
    description: `${feature} is planned for a future premium release. It isn't available yet.`,
  });
}

/** A locked control that explains the future premium feature when pressed. */
export function PremiumButton({
  feature,
  children,
  className,
}: {
  feature: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() => notifyPremiumComingSoon(feature)}
      className={cn("h-11 rounded-xl border-warm/40 text-warm hover:bg-warm-soft", className)}
    >
      <Crown className="size-4" aria-hidden="true" />
      {children}
      <PremiumBadge className="ml-1" />
    </Button>
  );
}

const PLANNED = [
  "Advanced school-selection tools",
  "Enhanced PDF reports",
  "More detailed school comparisons",
  "Personalised school recommendations",
  "Additional planning tools",
];

export function PremiumPromo({ className }: { className?: string }) {
  return (
    <section
      aria-labelledby="premium-promo-heading"
      className={cn("surface-card border-warm/30 bg-warm-soft/40 p-6", className)}
    >
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-warm px-2.5 py-1 text-xs font-semibold text-warm-foreground">
            <Sparkles className="size-3.5" aria-hidden="true" />
            In development
          </span>
          <h2 id="premium-promo-heading" className="mt-3 font-display text-xl font-bold">
            Get more from your school search
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            We're building optional premium planning tools on top of the free finder. Everything you
            use today stays free — these are additions, not replacements.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {PLANNED.map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm">
                <Crown className="mt-0.5 size-4 shrink-0 text-warm" aria-hidden="true" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="shrink-0">
          <PremiumButton feature="Premium planning tools" className="w-full lg:w-auto">
            Learn more
          </PremiumButton>
          <p className="mt-2 max-w-[16rem] text-xs text-muted-foreground">
            Not yet available for purchase. No payment or subscription is set up.
          </p>
        </div>
      </div>
    </section>
  );
}
