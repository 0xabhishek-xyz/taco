/**
 * Twin-transaction sniffer.
 *
 * On any new DEBIT, scan the last 5 minutes for another DEBIT with
 * same merchant family + amount within ±2%. Flag as possible duplicate.
 */
import { and, desc, eq, gte } from 'drizzle-orm';

import { db } from '@lib/db';
import { type Transaction, transactions } from '@lib/db/schema';

const WINDOW_MIN = 5;
const AMOUNT_TOLERANCE = 0.02; // ±2%

export async function findTwinCandidate(input: {
  amount: number;
  merchantId: string | null;
  occurredAt: number;
}): Promise<Transaction | null> {
  if (!input.merchantId) return null;

  const cutoff = input.occurredAt - WINDOW_MIN * 60 * 1000;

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

  const low = input.amount * (1 - AMOUNT_TOLERANCE);
  const high = input.amount * (1 + AMOUNT_TOLERANCE);

  for (const c of candidates) {
    if (c.occurredAt === input.occurredAt) continue; // skip self
    if (c.amount >= low && c.amount <= high && !c.possibleDuplicateOf) {
      return c;
    }
  }
  return null;
}
