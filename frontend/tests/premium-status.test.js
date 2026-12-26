import { describe, expect, it } from "bun:test";
import { resolvePremium } from "../src/hooks/use-premium.ts";

const now = new Date("2026-12-25T12:00:00.000Z");

describe("resolvePremium", () => {
  it("does not treat a missing expiry as an active monthly entitlement", () => {
    expect(resolvePremium({ is_premium: true, premium_expires_at: null }, now)).toMatchObject({
      isPremium: false,
      isExpired: false,
      premiumExpiresAt: null,
    });
  });

  it("accepts a valid future expiry", () => {
    expect(
      resolvePremium({ is_premium: true, premium_expires_at: "2027-01-25T12:00:00.000Z" }, now)
        .isPremium,
    ).toBe(true);
  });

  it("rejects an expired entitlement", () => {
    expect(
      resolvePremium({ is_premium: true, premium_expires_at: "2026-12-24T12:00:00.000Z" }, now),
    ).toMatchObject({ isPremium: false, isExpired: true });
  });
});
