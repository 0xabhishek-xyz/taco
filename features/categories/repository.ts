import { asc, eq } from 'drizzle-orm';

import { db } from '@lib/db';
import { type Category, categories, type NewCategory } from '@lib/db/schema';
import { newId } from '@lib/utils/id';

export const categoryRepo = {
  async findAll(): Promise<Category[]> {
    return db.select().from(categories).orderBy(asc(categories.sortOrder), asc(categories.name));
  },
  async findById(id: string): Promise<Category | undefined> {
    const rows = await db.select().from(categories).where(eq(categories.id, id)).limit(1);
    return rows[0];
  },
  async insert(
    input: Omit<NewCategory, 'id' | 'createdAt' | 'updatedAt' | 'isStarter' | 'sortOrder'>,
  ): Promise<Category> {
    const id = newId();
    const now = Date.now();
    const all = await this.findAll();
    const nextSort = (all[all.length - 1]?.sortOrder ?? 15) + 1;
    const row: NewCategory = {
      ...input,
      id,
      isStarter: 0,
      sortOrder: nextSort,
      createdAt: now,
      updatedAt: now,
    };
    await db.insert(categories).values(row);
    const inserted = await this.findById(id);
    if (!inserted) throw new Error('category insert returned no row');
    return inserted;
  },
  async remove(id: string): Promise<void> {
    // Don't allow deleting starters; UI also blocks this.
    const cat = await this.findById(id);
    if (!cat || cat.isStarter) return;
    await db.delete(categories).where(eq(categories.id, id));
  },
};
