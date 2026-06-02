/**
 * Merchant + merchant-pattern repository.
 *
 * Merchant memory works in two layers:
 *   1. merchants table — one row per canonical merchant
 *   2. merchant_patterns table — usage patterns per merchant
 *      (Phase 1 W2: single pattern; Phase 3 ships multi-axis)
 *
 * On manual entry: as the user types a merchant name, we look up patterns
 * matching the normalized name and suggest the most-recently-used
 * category + bucket from the best pattern.
 *
 * On save: if no pattern exists yet for (merchant + matcher), create one.
 * Otherwise increment its confirmation count + last_seen_at.
 */
import { and, desc, eq, like } from 'drizzle-orm';

import { db } from '@lib/db';
import {
  type Bucket,
  type Merchant,
  type MerchantPattern,
  type NewMerchant,
  type NewMerchantPattern,
  merchantPatterns,
  merchants,
} from '@lib/db/schema';
import { newId } from '@lib/utils/id';
import { normalizeMerchantName } from '@lib/utils/strings';

export interface MerchantSuggestion {
  merchant: Merchant;
  pattern: MerchantPattern;
}

export const merchantRepo = {
  /**
   * Fuzzy lookup as the user types. Matches on normalized prefix.
   * Returns the most-recently-seen merchant + its best pattern.
   */
  async suggestForName(rawName: string): Promise<MerchantSuggestion | null> {
    const norm = normalizeMerchantName(rawName);
    if (!norm || norm.length < 2) return null;

    const matches = await db
      .select()
      .from(merchants)
      .where(like(merchants.normalizedName, `${norm}%`))
      .limit(1);

    const merchant = matches[0];
    if (!merchant) return null;

    const patterns = await db
      .select()
      .from(merchantPatterns)
      .where(eq(merchantPatterns.merchantId, merchant.id))
      .orderBy(desc(merchantPatterns.lastSeenAt), desc(merchantPatterns.consecutiveConfirmations))
      .limit(1);

    const pattern = patterns[0];
    if (!pattern) return null;
    return { merchant, pattern };
  },

  async findOrCreateMerchant(canonicalName: string): Promise<Merchant> {
    const normalized = normalizeMerchantName(canonicalName);
    const existing = await db
      .select()
      .from(merchants)
      .where(eq(merchants.normalizedName, normalized))
      .limit(1);
    if (existing[0]) return existing[0];

    const now = Date.now();
    const row: NewMerchant = {
      id: newId(),
      canonicalName: canonicalName.trim(),
      normalizedName: normalized,
      createdAt: now,
      updatedAt: now,
    };
    await db.insert(merchants).values(row);
    return row as Merchant;
  },

  /**
   * Record that a transaction was confirmed for this merchant with the
   * given category + bucket. Increments the pattern's confirmation count
   * or creates a new pattern if none matches.
   *
   * Phase 1 W2 ships a single-pattern-per-merchant simplification.
   * Phase 3 expands this to multi-axis patterns (amount-range × time-of-day).
   */
  async recordConfirmation(input: {
    merchantId: string;
    accountId: string | null;
    categoryId: string | null;
    bucket: Bucket | null;
  }): Promise<MerchantPattern> {
    const { merchantId, accountId, categoryId, bucket } = input;

    // Find existing pattern that matches category + bucket on this merchant.
    const existing = await db
      .select()
      .from(merchantPatterns)
      .where(
        and(
          eq(merchantPatterns.merchantId, merchantId),
          categoryId ? eq(merchantPatterns.categoryId, categoryId) : eq(merchantPatterns.merchantId, merchantId),
        ),
      )
      .limit(1);

    const matched = existing[0];
    const now = Date.now();

    if (matched && matched.categoryId === categoryId && matched.bucket === bucket) {
      // Bump confirmation count + last seen.
      await db
        .update(merchantPatterns)
        .set({
          consecutiveConfirmations: matched.consecutiveConfirmations + 1,
          consecutiveOverrides: 0,
          lastSeenAt: now,
          updatedAt: now,
        })
        .where(eq(merchantPatterns.id, matched.id));
      return { ...matched, consecutiveConfirmations: matched.consecutiveConfirmations + 1 };
    }

    // No matching pattern — create a fresh one (Apprentice tier).
    const row: NewMerchantPattern = {
      id: newId(),
      merchantId,
      accountId,
      categoryId,
      bucket,
      trustTier: 'apprentice',
      consecutiveConfirmations: 1,
      consecutiveOverrides: 0,
      lastSeenAt: now,
      createdAt: now,
      updatedAt: now,
    };
    await db.insert(merchantPatterns).values(row);
    return row as MerchantPattern;
  },
};
