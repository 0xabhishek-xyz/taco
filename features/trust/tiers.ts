/**
 * Trust Ladder — promotion + demotion logic.
 *
 *   Apprentice  → 3 silent confirms        → Journeyman
 *   Journeyman  → 3 more silent confirms   → Trusted
 *   Trusted     → 30 days no override      → Master
 *
 * Demotion: 3 user-overrides in 7 days → drop one tier.
 *
 * Pure functions. No DB, no React.
 */
import type { TrustTier } from '@lib/db/schema';

const PROMOTE_AT = 3; // confirms needed to promote
const MASTER_DAYS = 30;

export interface TierAdvanceInput {
  currentTier: TrustTier;
  consecutiveConfirmations: number;
  trustedSinceAt: number | null;
}

export interface TierAdvanceOutput {
  newTier: TrustTier;
  resetConfirmations: boolean; // whether to reset the counter after promotion
  trustedSinceAt: number | null;
}

/**
 * After a fresh confirmation: decide if the tier should advance.
 */
export function advanceAfterConfirmation(input: TierAdvanceInput): TierAdvanceOutput {
  const { currentTier, consecutiveConfirmations, trustedSinceAt } = input;
  const next = consecutiveConfirmations + 1;

  switch (currentTier) {
    case 'apprentice':
      if (next >= PROMOTE_AT) {
        return { newTier: 'journeyman', resetConfirmations: true, trustedSinceAt: null };
      }
      return { newTier: 'apprentice', resetConfirmations: false, trustedSinceAt: null };

    case 'journeyman':
      if (next >= PROMOTE_AT) {
        return { newTier: 'trusted', resetConfirmations: true, trustedSinceAt: Date.now() };
      }
      return { newTier: 'journeyman', resetConfirmations: false, trustedSinceAt: null };

    case 'trusted': {
      const sinceTrusted = trustedSinceAt ? Date.now() - trustedSinceAt : 0;
      const eligibleForMaster = sinceTrusted > MASTER_DAYS * 24 * 60 * 60 * 1000;
      if (eligibleForMaster) {
        return { newTier: 'master', resetConfirmations: true, trustedSinceAt };
      }
      return { newTier: 'trusted', resetConfirmations: false, trustedSinceAt };
    }

    case 'master':
      return { newTier: 'master', resetConfirmations: false, trustedSinceAt };
  }
}

/**
 * After an override (user changed the suggestion): consider demotion.
 *
 * 3 overrides within a 7-day rolling window → drop one tier + reset counters.
 */
export function demoteAfterOverride(input: {
  currentTier: TrustTier;
  consecutiveOverrides: number;
}): { newTier: TrustTier; resetCounters: boolean } {
  const nextOverrides = input.consecutiveOverrides + 1;
  if (nextOverrides < 3) {
    return { newTier: input.currentTier, resetCounters: false };
  }

  const order: TrustTier[] = ['apprentice', 'journeyman', 'trusted', 'master'];
  const i = order.indexOf(input.currentTier);
  const newTier = i > 0 ? order[i - 1]! : 'apprentice';
  return { newTier, resetCounters: true };
}

/**
 * Should a transaction auto-confirm based on the merchant's tier + variance?
 *   - Trusted / Master + within band → silent auto-log
 *   - Trusted with variance OUT-of-band → surface as Pending (one-shot demote)
 *   - Apprentice / Journeyman → Pending
 */
export function shouldAutoConfirm(input: {
  tier: TrustTier;
  withinVarianceBand: boolean;
  isStale: boolean;
}): boolean {
  const { tier, withinVarianceBand, isStale } = input;
  if (isStale) return false; // 60-day staleness rule
  if (!withinVarianceBand) return false;
  return tier === 'trusted' || tier === 'master';
}
