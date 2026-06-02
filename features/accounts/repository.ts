import { asc, eq } from 'drizzle-orm';

import { db } from '@lib/db';
import { type Account, accounts, type NewAccount } from '@lib/db/schema';
import { newId } from '@lib/utils/id';

export const accountRepo = {
  async findAll(): Promise<Account[]> {
    return db
      .select()
      .from(accounts)
      .where(eq(accounts.isArchived, 0))
      .orderBy(asc(accounts.bank), asc(accounts.nickname));
  },

  async findById(id: string): Promise<Account | undefined> {
    const rows = await db.select().from(accounts).where(eq(accounts.id, id)).limit(1);
    return rows[0];
  },

  async insert(
    input: Omit<NewAccount, 'id' | 'createdAt' | 'updatedAt' | 'isArchived'>,
  ): Promise<Account> {
    const id = newId();
    const now = Date.now();
    const row: NewAccount = { ...input, id, isArchived: 0, createdAt: now, updatedAt: now };
    await db.insert(accounts).values(row);
    const inserted = await this.findById(id);
    if (!inserted) throw new Error('account insert returned no row');
    return inserted;
  },

  async update(id: string, patch: Partial<Account>): Promise<void> {
    await db
      .update(accounts)
      .set({ ...patch, updatedAt: Date.now() })
      .where(eq(accounts.id, id));
  },

  async archive(id: string): Promise<void> {
    await db
      .update(accounts)
      .set({ isArchived: 1, updatedAt: Date.now() })
      .where(eq(accounts.id, id));
  },
};
