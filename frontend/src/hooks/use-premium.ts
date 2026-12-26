import { useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import type { Profile } from "@/context/AuthContext";

export type PremiumStatus = {
  /** True only when the profile is marked premium and has not expired. */
  isPremium: boolean;
  /** Expiry date of the premium period, when one is set. */
  premiumExpiresAt: Date | null;
  /** True when premium was granted but the expiry date has already passed. */
  isExpired: boolean;
  loading: boolean;
};

/** Pure helper so premium rules live in exactly one place. */
export function resolvePremium(
  profile: Pick<Profile, "is_premium" | "premium_expires_at"> | null | undefined,
  now: Date = new Date(),
): { isPremium: boolean; premiumExpiresAt: Date | null; isExpired: boolean } {
  const expiresAt = profile?.premium_expires_at ? new Date(profile.premium_expires_at) : null;
  const validExpiry = expiresAt && !Number.isNaN(expiresAt.getTime()) ? expiresAt : null;
  const flagged = profile?.is_premium === true;
  const expired = flagged && validExpiry !== null && validExpiry.getTime() <= now.getTime();

  return {
    // Premium is monthly; a bare flag without a valid expiry must not unlock it.
    isPremium: flagged && validExpiry !== null && !expired,
    premiumExpiresAt: validExpiry,
    isExpired: expired,
  };
}

/** Reusable premium status for any component in the app. */
export function usePremium(): PremiumStatus {
  const { profile, loading } = useAuth();

  return useMemo(() => {
    const resolved = resolvePremium(profile);
    return { ...resolved, loading };
  }, [profile, loading]);
}
