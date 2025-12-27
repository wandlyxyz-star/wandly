/**
 * Access tier system for arbitrage opportunities
 * Based on $WAND token balance
 */

// Christmas Event Configuration
const CHRISTMAS_EVENT_START = new Date("2025-12-15T00:00:00Z");
const CHRISTMAS_EVENT_END = new Date("2026-01-07T23:59:59Z");

/**
 * Check if we're currently in the Christmas event period.
 * During this period, all users get PREMIUM access.
 */
export function isChristmasEvent(): boolean {
  const now = new Date();
  return now >= CHRISTMAS_EVENT_START && now <= CHRISTMAS_EVENT_END;
}

export const ACCESS_TIERS = {
  FREE: {
    name: "Free Access",
    minBalance: 0,
    maxOpportunities: 1,
    color: "gray",
    icon: "👀",
    description: "Free access to 1 arbitrage opportunity",
  },
  BASIC: {
    name: "Basic",
    minBalance: 2000,
    maxOpportunities: 3,
    color: "teal",
    icon: "🔓",
    description: "Access to 3 arbitrage opportunities",
  },
  PREMIUM: {
    name: "Premium",
    minBalance: 10000,
    maxOpportunities: Infinity,
    color: "gold",
    icon: "👑",
    description: "Unlimited access to all opportunities",
  },
} as const;

export type TierLevel = "FREE" | "BASIC" | "PREMIUM";

/**
 * Get the user's current access tier based on their $WAND balance
 * During Christmas event (Dec 15 - Jan 7), all users get PREMIUM access.
 */
export function getUserTier(balance: number): TierLevel {
  // Christmas event: everyone gets PREMIUM
  if (isChristmasEvent()) {
    return "PREMIUM";
  }

  if (balance >= ACCESS_TIERS.PREMIUM.minBalance) {
    return "PREMIUM";
  }
  if (balance >= ACCESS_TIERS.BASIC.minBalance) {
    return "BASIC";
  }
  return "FREE"; // Default tier, no wallet required
}

/**
 * Get the next tier and how many tokens needed
 * Returns null during Christmas event (everyone is PREMIUM)
 */
export function getNextTier(balance: number): { tier: TierLevel; tokensNeeded: number } | null {
  // During Christmas event, everyone is already at max tier
  if (isChristmasEvent()) {
    return null;
  }

  if (balance >= ACCESS_TIERS.PREMIUM.minBalance) {
    return null; // Already at max tier
  }
  if (balance >= ACCESS_TIERS.BASIC.minBalance) {
    return {
      tier: "PREMIUM",
      tokensNeeded: ACCESS_TIERS.PREMIUM.minBalance - balance,
    };
  }
  return {
    tier: "BASIC",
    tokensNeeded: ACCESS_TIERS.BASIC.minBalance - balance,
  };
}

/**
 * Check if a specific opportunity index is accessible for the user
 */
export function isOpportunityAccessible(opportunityIndex: number, balance: number): boolean {
  const tier = getUserTier(balance);
  const maxOpportunities = ACCESS_TIERS[tier].maxOpportunities;
  return opportunityIndex < maxOpportunities;
}

/**
 * Get progress to next tier (0-100)
 * Shows absolute progress: current balance / next tier requirement
 */
export function getTierProgress(balance: number): number {
  const nextTierInfo = getNextTier(balance);

  if (!nextTierInfo) {
    return 100; // Max tier reached
  }

  const nextTierMin = ACCESS_TIERS[nextTierInfo.tier].minBalance;
  const progress = (balance / nextTierMin) * 100;

  return Math.min(100, Math.max(0, progress));
}
