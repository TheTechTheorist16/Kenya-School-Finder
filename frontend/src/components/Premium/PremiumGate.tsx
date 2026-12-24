import type { ReactNode } from "react";
import { Crown, Lock, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { PremiumBadge } from "@/components/Premium/Premium";
import { usePremium } from "@/hooks/use-premium";
import { useAuth } from "@/context/AuthContext";

type PremiumGateProps = {
  /** Short name of the protected feature, shown in the locked state. */
  feature: string;
  description?: string;
  /** Optional custom locked state; replaces the default upgrade card. */
  fallback?: ReactNode;
  className?: string;
  children: ReactNode;
};

/**
 * Wraps premium-only UI. Premium users see the feature, everyone else sees an
 * upgrade/locked state. Payments are not implemented yet.
 */
export function PremiumGate({
  feature,
  description,
  fallback,
  className,
  children,
}: PremiumGateProps) {
  const { isPremium, loading } = usePremium();
  const { user } = useAuth();

  if (loading) {
    return (
      <div
        className={cn("surface-card h-32 animate-pulse bg-muted/40", className)}
        aria-hidden="true"
      />
    );
  }

  if (isPremium) return <>{children}</>;
  if (fallback) return <>{fallback}</>;

  return (
    <section
      className={cn(
        "surface-card relative overflow-hidden border-warm/30 bg-warm-soft/40 p-6 text-center",
        className,
      )}
    >
      <span className="inline-flex size-11 items-center justify-center rounded-full bg-warm text-warm-foreground">
        <Lock className="size-5" aria-hidden="true" />
      </span>
      <h3 className="mt-4 flex items-center justify-center gap-2 font-display text-lg font-bold">
        {feature}
        <PremiumBadge />
      </h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
        {description ??
          "This is part of the premium planning tools we're building. Everything you use today stays free."}
      </p>
      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        {user ? (
          <Button asChild variant="outline" className="h-11 rounded-xl border-warm/40 text-warm">
            <Link to="/account">
              <Crown className="size-4" aria-hidden="true" />
              View your plan
            </Link>
          </Button>
        ) : (
          <Button asChild variant="outline" className="h-11 rounded-xl border-warm/40 text-warm">
            <Link to="/login">
              <Sparkles className="size-4" aria-hidden="true" />
              Sign in to check your plan
            </Link>
          </Button>
        )}
      </div>
      <p className="mt-3 text-xs text-muted-foreground">
        Not yet available for purchase. No payment or subscription is set up.
      </p>
    </section>
  );
}
