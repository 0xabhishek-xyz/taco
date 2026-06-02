/**
 * Taco — Drizzle client over expo-sqlite.
 *
 * The local SQLite database is the source of truth for all reads.
 * Writes go here first (optimistic), then a background sync (Day 4+)
 * mirrors to Supabase.
 */
import { drizzle } from 'drizzle-orm/expo-sqlite';
import { openDatabaseSync } from 'expo-sqlite';

import * as schema from './schema';

const DB_NAME = 'taco.db';

/**
 * The expo-sqlite handle. Exposed for `useMigrations` and for any code
 * that needs raw SQL escape hatches. Prefer the `db` export below.
 */
export const sqlite = openDatabaseSync(DB_NAME, {
  enableChangeListener: true,
});

/**
 * The Drizzle ORM client. Use this for all typed queries.
 *
 *   import { db } from '@lib/db';
 *   import { transactions } from '@lib/db/schema';
 *
 *   const today = await db.select().from(transactions).limit(10);
 */
export const db = drizzle(sqlite, { schema });

export type Db = typeof db;
