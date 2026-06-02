/**
 * Refund / reversal auto-cancel matcher.
 *
 * On an incoming CREDIT, look back 7 days for a matching DEBIT
 * (same merchant family, amount within ±5%). If found, surface a prompt.
 */
import { and, desc, eq, gte } from 'drizzle-orm';

import { db } from '@lib/db';
import { type Transaction, transactions } from '@lib/db/schema';

const LOOKBACK_DAYS = 7;
const AMOUNT_TOLERANCE = 0.05; // ±5%

export async function findRefundCandidate(input: {
  creditAmount: number;
  merchantId: string | null;
}): Promise<Transaction | null> {
  if (!input.merchantId) return null;

  const cutoff = Date.now() - LOOKBACK_DAYS * 24 * 60 * 60 * 1000;

  const candidates = await db
    .select()
    .from(transactions)
    .where(
      and(
        eq(transactions.merchantId, input.merchantId),
        eq(transactions.direction, 'debit'),
        gte(transactions.occurredAt, cutoff),
      ),
    )
    .orderBy(desc(transactions.occurredAt));

  const low = input.creditAmount * (1 - AMOUNT_TOLERANCE);
  const high = input.creditAmount * (1 + AMOUNT_TOLERANCE);

  for (const c of candidates) {
    if (c.amount >= low && c.amount <= high && !c.refundPairId) {
      return c;
    }
  }
  return null;
}
