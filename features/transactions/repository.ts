/**
 * Transactions repository — typed CRUD over Drizzle/SQLite.
 *
 * Pure async functions. No React, no hooks. Easily unit-testable.
 * Hooks in ./hooks.ts wrap these with TanStack Query.
 */
import { and, count, desc, eq, gte, lte } from 'drizzle-orm';

import { db } from '@lib/db';
import {
  type NewTransaction,
  type Transaction,
  transactions,
} from '@lib/db/schema';
import { dayRange } from '@lib/utils/dates';
import { newId } from '@lib/utils/id';

export const txnRepo = {
  /**
   * Confirmed transactions for a given calendar day, newest first.
   * Pending and dismissed are excluded from Day view.
   */
  async findByDate(date: Date): Promise<Transaction[]> {
    const { start, end } = dayRange(date);
    return db
      .select()
      .from(transactions)
      .where(
        and(
          gte(transactions.occurredAt, start),
          lte(transactions.occurredAt, end),
          eq(transactions.status, 'confirmed'),
        ),
      )
      .orderBy(desc(transactions.occurredAt));
  },

  async findById(id: string): Promise<Transaction | undefined> {
    const rows = await db.select().from(transactions).where(eq(transactions.id, id)).limit(1);
    return rows[0];
  },

  /**
   * Recent transactions across all days (for merchant memory, dev debug).
   */
  async findRecent(limit = 50): Promise<Transaction[]> {
    return db
      .select()
      .from(transactions)
      .orderBy(desc(transactions.occurredAt))
      .limit(limit);
  },

  /**
   * All pending transactions, newest first — drives the Pending Cards Stack.
   */
  async findPending(): Promise<Transaction[]> {
    return db
      .select()
      .from(transactions)
      .where(eq(transactions.status, 'pending'))
      .orderBy(desc(transactions.occurredAt));
  },

  async pendingCount(): Promise<number> {
    const rows = await db
      .select({ value: count() })
      .from(transactions)
      .where(eq(transactions.status, 'pending'));
    return rows[0]?.value ?? 0;
  },

  async insert(
    input: Omit<NewTransaction, 'id' | 'createdAt' | 'updatedAt'> & Partial<Pick<NewTransaction, 'id'>>,
  ): Promise<Transaction> {
    const id = input.id ?? newId();
    const now = Date.now();
    const row: NewTransaction = { ...input, id, createdAt: now, updatedAt: now };
    await db.insert(transactions).values(row);
    const inserted = await this.findById(id);
    if (!inserted) throw new Error('transaction insert returned no row');
    return inserted;
  },

  async update(id: string, patch: Partial<Transaction>): Promise<void> {
    await db
      .update(transactions)
      .set({ ...patch, updatedAt: Date.now() })
      .where(eq(transactions.id, id));
  },

  async confirmPending(id: string, patch: Partial<Transaction> = {}): Promise<void> {
    await db
      .update(transactions)
      .set({ ...patch, status: 'confirmed', updatedAt: Date.now() })
      .where(eq(transactions.id, id));
  },

  async dismissPending(id: string): Promise<void> {
    await db
      .update(transactions)
      .set({ status: 'dismissed', updatedAt: Date.now() })
      .where(eq(transactions.id, id));
  },

  async remove(id: string): Promise<void> {
    await db.delete(transactions).where(eq(transactions.id, id));
  },

  async dayTotals(date: Date): Promise<{
    total: number;
    personal: number;
    business: number;
    count: number;
  }> {
    const rows = await this.findByDate(date);
    let total = 0;
    let personal = 0;
    let business = 0;
    for (const r of rows) {
      if (r.direction === 'credit') continue;
      total += r.amount;
      if (r.bucket === 'personal') personal += r.amount;
      if (r.bucket === 'business') business += r.amount;
    }
    return { total, personal, business, count: rows.length };
  },
};
