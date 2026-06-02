/**
 * Taco — seed data for first-run database initialization.
 *
 * Idempotent: safe to call on every app start. Only inserts if a category
 * with the same name doesn't already exist.
 */
import { sql } from 'drizzle-orm';

import { db } from './client';
import { categories, type NewCategory } from './schema';

/**
 * The 15 starter categories per Phase 1 Design Brief §3.8.
 *
 * Icon names are Phosphor icon names without the 'ph-' prefix; map to
 * the phosphor-react-native component name (e.g., 'fork-knife' → ForkKnife).
 *
 * colorToken maps to design tokens — used by the tinted icon tile renderer
 * to pick the bg + icon color pair (e.g., 'mint' → mintTint bg + mintDeep icon).
 */
const STARTER_CATEGORIES: Omit<NewCategory, 'id' | 'createdAt' | 'updatedAt'>[] = [
  { name: 'Food',          icon: 'fork-knife',         colorToken: 'mint',   sortOrder:  1, isStarter: 1, isBusinessFriendly: 1 },
  { name: 'Transport',     icon: 'car',                colorToken: 'personal', sortOrder:  2, isStarter: 1, isBusinessFriendly: 1 },
  { name: 'Fuel',          icon: 'gas-pump',           colorToken: 'orange', sortOrder:  3, isStarter: 1, isBusinessFriendly: 1 },
  { name: 'Subscriptions', icon: 'television',         colorToken: 'teal',   sortOrder:  4, isStarter: 1, isBusinessFriendly: 1 },
  { name: 'Bills',         icon: 'file-text',          colorToken: 'ink',    sortOrder:  5, isStarter: 1, isBusinessFriendly: 1 },
  { name: 'Groceries',     icon: 'shopping-cart',      colorToken: 'mint',   sortOrder:  6, isStarter: 1, isBusinessFriendly: 0 },
  { name: 'Supplies',      icon: 'package',            colorToken: 'ink',    sortOrder:  7, isStarter: 1, isBusinessFriendly: 1 },
  { name: 'Salary',        icon: 'coins',              colorToken: 'mint',   sortOrder:  8, isStarter: 1, isBusinessFriendly: 0 },
  { name: 'Client Payment',icon: 'briefcase',          colorToken: 'orange', sortOrder:  9, isStarter: 1, isBusinessFriendly: 1 },
  { name: 'Health',        icon: 'heart',              colorToken: 'rose',   sortOrder: 10, isStarter: 1, isBusinessFriendly: 0 },
  { name: 'Personal Care', icon: 'sparkle',            colorToken: 'rose',   sortOrder: 11, isStarter: 1, isBusinessFriendly: 0 },
  { name: 'Entertainment', icon: 'game-controller',    colorToken: 'teal',   sortOrder: 12, isStarter: 1, isBusinessFriendly: 0 },
  { name: 'Travel',        icon: 'airplane',           colorToken: 'personal', sortOrder: 13, isStarter: 1, isBusinessFriendly: 1 },
  { name: 'Shopping',      icon: 'shopping-bag',       colorToken: 'rose',   sortOrder: 14, isStarter: 1, isBusinessFriendly: 0 },
  { name: 'Other',         icon: 'dots-three-circle',  colorToken: 'ink',    sortOrder: 15, isStarter: 1, isBusinessFriendly: 1 },
];

/**
 * Insert the 15 starter categories if they don't already exist.
 * Uses a simple uuid-ish id derived from the name slug so re-seeding stays
 * idempotent without an OR IGNORE on the unique index.
 */
export async function seedStarterCategories(): Promise<void> {
  const existing = await db.select({ id: categories.id }).from(categories).limit(1);
  if (existing.length > 0) return; // already seeded

  const rows: NewCategory[] = STARTER_CATEGORIES.map((c) => ({
    ...c,
    id: `starter:${c.name.toLowerCase().replace(/\s+/g, '-')}`,
  }));

  await db.insert(categories).values(rows).onConflictDoNothing();
}

// Silence linter if sql import drops in a future refactor.
void sql;
