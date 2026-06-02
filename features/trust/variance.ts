/**
 * Variance overlay for the Trust Ladder.
 *
 * A transaction within ±25% of the merchant's rolling 30-day average uses
 * the pattern's normal tier behaviour. Outside the band, the single
 * transaction is demoted one tier (Trusted → Journeyman just for this card).
 *
 * The merchant's tier on file STAYS — we only demote the in-flight card.
 */
import type { Transaction } from '@lib/db/schema';

const BAND = 0.25; // ±25%
const STALE_DAYS = 60;

export interface VarianceVerdict {
  withinBand: boolean;
  stale: boolean;
}

/**
 * Given the current pattern's matching transactions and the new amount,
 * decide if the new amount is within band and whether the pattern is stale.
 */
export function evaluateVariance(input: {
  newAmount: number;
  recentTxns: Transaction[];
  lastSeenAt: number | null;
}): VarianceVerdict {
  const { newAmount, recentTxns, lastSeenAt } = input;

  if (recentTxns.length === 0) return { withinBand: true, stale: false };

  const last30 = Date.now() - 30 * 24 * 60 * 60 * 1000;
  const relevant = recentTxns.filter((t) => t.occurredAt >= last30);
  if (relevant.length === 0) {
    // No data in the last 30d; rely on staleness check only
    return { withinBand: true, stale: isStale(lastSeenAt) };
  }

  const avg = relevant.reduce((acc, t) => acc + t.amount, 0) / relevant.length;
  const low = avg * (1 - BAND);
  const high = avg * (1 + BAND);
  const withinBand = newAmount >= low && newAmount <= high;

  return { withinBand, stale: isStale(lastSeenAt) };
}

const isStale = (lastSeenAt: number | null): boolean => {
  if (!lastSeenAt) return false;
  return Date.now() - lastSeenAt > STALE_DAYS * 24 * 60 * 60 * 1000;
};
