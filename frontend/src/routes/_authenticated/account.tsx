import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Crown, LogOut, Mail, CalendarDays } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { PremiumBadge } from "@/components/Premium/Premium";
import { usePremium } from "@/hooks/use-premium";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "Your account — Kenya School Finder" },
      {
        name: "description",
        content: "View your Kenya School Finder account details and plan status.",
      },
      { property: "og:title", content: "Your account — Kenya School Finder" },
      { property: "og:description", content: "Your Kenya School Finder account details." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AccountPage,
});

function formatDate(value?: string | null) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not available";
  return date.toLocaleDateString("en-KE", { year: "numeric", month: "long", day: "numeric" });
}

function AccountPage() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const { isPremium, premiumExpiresAt, isExpired } = usePremium();

  const handleSignOut = async () => {
    await signOut();
    void navigate({ to: "/", replace: true });
  };

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Account</p>
      <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">Your account</h1>
      <p className="mt-3 text-muted-foreground">
        Your account details. School searching, favorites and comparisons keep working exactly as
        before, signed in or not.
      </p>

      <div className="surface-card mt-8 divide-y divide-border">
        <div className="flex items-start gap-3 p-5">
          <Mail className="mt-0.5 size-5 text-primary" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Email
            </p>
            <p className="mt-1 font-medium">{user?.email ?? "Not available"}</p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-5">
          <CalendarDays className="mt-0.5 size-5 text-primary" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Account created
            </p>
            <p className="mt-1 font-medium">
              {formatDate(user?.created_at ?? profile?.created_at ?? null)}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 p-5">
          <Crown className="mt-0.5 size-5 text-warm" aria-hidden="true" />
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Plan
            </p>
            <p className="mt-1 flex items-center gap-2 font-medium">
              {isPremium ? "Premium" : "Free"}
              {isPremium ? <PremiumBadge /> : null}
            </p>
            {isPremium && premiumExpiresAt ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Premium active until {formatDate(premiumExpiresAt.toISOString())}.
              </p>
            ) : null}
            {isExpired ? (
              <p className="mt-1 text-sm text-muted-foreground">
                Your premium period ended on {formatDate(premiumExpiresAt?.toISOString() ?? null)},
                so your account is back on the free plan.
              </p>
            ) : null}
            <p className="mt-1 text-sm text-muted-foreground">
              Everything in the finder is free. Premium planning tools are still in development —
              nothing is available for purchase yet.
            </p>
          </div>
        </div>
      </div>

      <Button onClick={handleSignOut} variant="outline" className="mt-8 h-11 rounded-xl">
        <LogOut className="size-4" aria-hidden="true" />
        Log out
      </Button>
    </div>
  );
}
