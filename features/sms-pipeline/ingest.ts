/**
 * SMS ingestion pipeline.
 *
 *   raw SMS string
 *      ↓
 *   parseSms (HDFC or SBI)
 *      ↓
 *   findOrCreateMerchant (by hint)
 *      ↓
 *   refund-match (credits) / twin-detect (debits)
 *      ↓
 *   Trust Ladder check
 *      ↓
 *   Insert transaction → 'confirmed' if auto-trust, else 'pending'
 *      ↓
 *   If pending: fire local notification
 *
 * This same function is called from:
 *   - The "send to pipeline" button in Parser Test screen (Expo Go testing)
 *   - The native Kotlin BroadcastReceiver (sub-batch 2)
 */
import { eq } from 'drizzle-orm';

import { merchantRepo } from '@features/merchants/repository';
import { fireConfirmNotification } from '@features/notifications/fire';
import { parseSms } from '@features/parser';
import type { ParsedTransaction } from '@features/parser/types';
import { txnRepo } from '@features/transactions/repository';
import {
  advanceAfterConfirmation,
  evaluateVariance,
  shouldAutoConfirm,
} from '@features/trust';
import { db } from '@lib/db';
import {
  type MerchantPattern,
  merchantPatterns,
  type NewTransaction,
} from '@lib/db/schema';
import { log } from '@lib/utils/log';

import { findRefundCandidate } from './refund-match';
import { findTwinCandidate } from './twin-detect';

export interface IngestResult {
  ok: boolean;
  reason?: string;
  transactionId?: string;
  parsed?: ParsedTransaction;
  status?: 'pending' | 'confirmed';
  refundOf?: string;
  twinOf?: string;
}

export async function ingestSms(raw: string): Promise<IngestResult> {
  const parseResult = parseSms(raw);
  if (!parseResult.ok || !parseResult.parsed) {
    log.warn('ingest: parse failed', { reason: parseResult.reason });
    return { ok: false, reason: parseResult.reason };
  }

  const parsed = parseResult.parsed;
  log.info('ingest: parsed', { bank: parsed.bank, smsType: parsed.smsType, amount: parsed.amount });

  // 1. Merchant resolution
  let merchantId: string | null = null;
  let bestPattern: MerchantPattern | null = null;
  if (parsed.merchantHint) {
    const m = await merchantRepo.findOrCreateMerchant(parsed.merchantHint);
    merchantId = m.id;

    const patterns = await db
      .select()
      .from(merchantPatterns)
      .where(eq(merchantPatterns.merchantId, merchantId))
      .limit(1);
    bestPattern = patterns[0] ?? null;
  }

  // 2. Refund check (credits only)
  let refundOf: string | undefined;
  if (parsed.direction === 'credit' && merchantId) {
    const refundCand = await findRefundCandidate({
      creditAmount: parsed.amount,
      merchantId,
    });
    if (refundCand) refundOf = refundCand.id;
  }

  // 3. Twin check (debits only)
  let twinOf: string | undefined;
  if (parsed.direction === 'debit' && merchantId) {
    const twin = await findTwinCandidate({
      amount: parsed.amount,
      merchantId,
      occurredAt: parsed.occurredAt,
    });
    if (twin) twinOf = twin.id;
  }

  // 4. Trust check
  let autoConfirm = false;
  if (bestPattern) {
    const recent = await txnRepo.findRecent(20);
    const verdict = evaluateVariance({
      newAmount: parsed.amount,
      recentTxns: recent.filter((t) => t.merchantId === merchantId),
      lastSeenAt: bestPattern.lastSeenAt,
    });
    autoConfirm = shouldAutoConfirm({
      tier: bestPattern.trustTier as 'apprentice' | 'journeyman' | 'trusted' | 'master',
      withinVarianceBand: verdict.withinBand,
      isStale: verdict.stale,
    });
  }

  // Refund / twin → always require user confirmation
  if (refundOf || twinOf) autoConfirm = false;

  const status: 'pending' | 'confirmed' = autoConfirm ? 'confirmed' : 'pending';

  // 5. Insert
  const txn = await txnRepo.insert({
    amount: parsed.amount,
    direction: parsed.direction,
    merchantId,
    categoryId: bestPattern?.categoryId ?? null,
    bucket: bestPattern?.bucket ?? null,
    occurredAt: parsed.occurredAt,
    source: 'sms',
    status,
    refundPairId: refundOf ?? null,
    possibleDuplicateOf: twinOf ?? null,
  } as Omit<NewTransaction, 'id' | 'createdAt' | 'updatedAt'>);

  // 6. If auto-confirmed, advance the Trust Ladder silently
  if (autoConfirm && bestPattern) {
    const adv = advanceAfterConfirmation({
      currentTier: bestPattern.trustTier as 'apprentice' | 'journeyman' | 'trusted' | 'master',
      consecutiveConfirmations: bestPattern.consecutiveConfirmations,
      trustedSinceAt: bestPattern.trustedSinceAt,
    });
    await db
      .update(merchantPatterns)
      .set({
        trustTier: adv.newTier,
        consecutiveConfirmations: adv.resetConfirmations
          ? 0
          : bestPattern.consecutiveConfirmations + 1,
        consecutiveOverrides: 0,
        trustedSinceAt: adv.trustedSinceAt,
        lastSeenAt: Date.now(),
        updatedAt: Date.now(),
      })
      .where(eq(merchantPatterns.id, bestPattern.id));
  }

  // 7. If pending, fire a notification
  if (status === 'pending') {
    void fireConfirmNotification({
      amount: parsed.amount,
      merchantHint: parsed.merchantHint,
      bank: parsed.bank,
    });
  }

  log.info('ingest: complete', {
    status,
    transactionId: txn.id,
    refundOf,
    twinOf,
  });

  return {
    ok: true,
    transactionId: txn.id,
    parsed,
    status,
    refundOf,
    twinOf,
  };
}
