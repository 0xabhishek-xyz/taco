/**
 * Taco — local SQLite schema (Drizzle).
 *
 * Source of truth for the on-device data model. Supabase mirrors this schema
 * (Day 4) with RLS keyed on auth.uid(); the local DB is single-tenant, so we
 * skip user_id columns and let the sync layer attach them on flush.
 *
 * Conventions
 *   id          text uuid (generated client-side)
 *   amounts     integer paise (avoid float; ₹1.50 = 150)
 *   timestamps  integer unix milliseconds (Date.now())
 *   booleans    integer 0/1 (SQLite has no native bool)
 *   enums       text with documented allowed values (kept inline as constants)
 *
 * Money: every amount lives in paise. NEVER store rupees as float.
 *   ₹1,25,000 = 12,500,000 paise.
 */
import { sql } from 'drizzle-orm';
import { integer, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

// --- enums ---------------------------------------------------------

export const BANKS = ['HDFC', 'SBI', 'OTHER'] as const;
export type Bank = (typeof BANKS)[number];

export const BUCKETS = ['personal', 'business'] as const;
export type Bucket = (typeof BUCKETS)[number];

export const DIRECTIONS = ['debit', 'credit'] as const;
export type Direction = (typeof DIRECTIONS)[number];

export const SOURCES = ['manual', 'sms', 'statement', 'voice'] as const;
export type Source = (typeof SOURCES)[number];

export const TXN_STATUS = ['pending', 'confirmed', 'dismissed'] as const;
export type TxnStatus = (typeof TXN_STATUS)[number];

export const TRUST_TIERS = ['apprentice', 'journeyman', 'trusted', 'master'] as const;
export type TrustTier = (typeof TRUST_TIERS)[number];

// --- timestamps ----------------------------------------------------

const ts = () => integer('').notNull().$defaultFn(() => Date.now());

// --- tables --------------------------------------------------------

/**
 * Bank account / card the user has set up. Phase 1 supports HDFC + SBI for
 * SMS parsing; users can also record OTHER banks for manual entry.
 */
export const accounts = sqliteTable('accounts', {
  id: text('id').primaryKey(),
  bank: text('bank').notNull(),
  nickname: text('nickname').notNull(),
  last4: text('last4'),
  defaultBucket: text('default_bucket'), // personal | business | null (=ask)
  isArchived: integer('is_archived').notNull().default(0),
  createdAt: integer('created_at').notNull().$defaultFn(() => Date.now()),
  updatedAt: integer('updated_at').notNull().$defaultFn(() => Date.now()),
});

/**
 * Spend / income categories. 15 starters seeded on first run; users add custom
 * categories without limit. isStarter marks seeded rows (cannot be deleted).
 */
export const categories = sqliteTable(
  'categories',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    icon: text('icon').notNull(), // phosphor icon name, e.g. 'fork-knife'
    colorToken: text('color_token').notNull(), // 'mint' | 'orange' | 'rose' | ...
    isBusinessFriendly: integer('is_business_friendly').notNull().default(1),
    isStarter: integer('is_starter').notNull().default(0),
    sortOrder: integer('sort_order').notNull().default(0),
    createdAt: integer('created_at').notNull().$defaultFn(() => Date.now()),
    updatedAt: integer('updated_at').notNull().$defaultFn(() => Date.now()),
  },
  (t) => ({
    nameUnique: uniqueIndex('categories_name_unique').on(t.name),
  }),
);

/**
 * Canonical merchant. One row per real-world entity ("Mahmood", "HP Petrol").
 * normalizedName is the lowercased / whitespace-stripped form used for fuzzy
 * matching against SMS-extracted names.
 */
export const merchants = sqliteTable(
  'merchants',
  {
    id: text('id').primaryKey(),
    canonicalName: text('canonical_name').notNull(),
    normalizedName: text('normalized_name').notNull(),
    createdAt: integer('created_at').notNull().$defaultFn(() => Date.now()),
    updatedAt: integer('updated_at').notNull().$defaultFn(() => Date.now()),
  },
  (t) => ({
    normalizedUnique: uniqueIndex('merchants_normalized_unique').on(t.normalizedName),
  }),
);

/**
 * Multi-axis trust pattern. ONE merchant can have MULTIPLE patterns based on
 * (amount-range × time-of-day × day-of-week). Each pattern carries its own
 * Trust Ladder tier — that's what enables "lunchtime Mahmood ₹200 = Food,
 * Friday-evening Mahmood ₹2800 = Supplies" to coexist cleanly.
 *
 * Phase 2 ships single-axis (one pattern per merchant). Phase 3 ships
 * multi-axis. The schema is multi-axis from day one to avoid migration pain.
 */
export const merchantPatterns = sqliteTable('merchant_patterns', {
  id: text('id').primaryKey(),
  merchantId: text('merchant_id')
    .notNull()
    .references(() => merchants.id, { onDelete: 'cascade' }),
  accountId: text('account_id').references(() => accounts.id, { onDelete: 'set null' }),
  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
  bucket: text('bucket'), // personal | business | null

  // Pattern matchers (any NULL = matches any value on that axis)
  amountMin: integer('amount_min'), // paise
  amountMax: integer('amount_max'),
  timeOfDayBand: text('time_of_day_band'), // morning | lunchtime | evening | night | null
  dayOfWeekBand: text('day_of_week_band'), // weekday | weekend | null

  // Trust Ladder state
  trustTier: text('trust_tier').notNull().default('apprentice'),
  consecutiveConfirmations: integer('consecutive_confirmations').notNull().default(0),
  consecutiveOverrides: integer('consecutive_overrides').notNull().default(0),
  trustedSinceAt: integer('trusted_since_at'), // when tier became 'trusted' (for master promotion at +30d)
  lastSeenAt: integer('last_seen_at'),

  createdAt: integer('created_at').notNull().$defaultFn(() => Date.now()),
  updatedAt: integer('updated_at').notNull().$defaultFn(() => Date.now()),
});

/**
 * ATM cash withdrawals. NOT logged as expenses — they're transfers to a
 * virtual "Cash on hand" pool. balanceRemaining is the unspent portion; manual
 * Cash entries draw FIFO from active pools (Phase 3).
 */
export const cashPoolEntries = sqliteTable('cash_pool_entries', {
  id: text('id').primaryKey(),
  accountId: text('account_id').references(() => accounts.id, { onDelete: 'set null' }),
  amount: integer('amount').notNull(), // paise withdrawn
  balanceRemaining: integer('balance_remaining').notNull(), // paise unspent
  source: text('source').notNull().default('atm'), // 'atm' | 'manual'
  occurredAt: integer('occurred_at').notNull(),
  createdAt: integer('created_at').notNull().$defaultFn(() => Date.now()),
  updatedAt: integer('updated_at').notNull().$defaultFn(() => Date.now()),
});

/**
 * The main transactions table. Every confirmed expense / income lives here.
 *
 * status:
 *   'pending'    — captured but not user-confirmed (SMS-detected, awaiting Stack)
 *   'confirmed'  — user-confirmed (or auto-confirmed for Trusted/Master tier)
 *   'dismissed'  — user said "not mine"
 *
 * refundPairId / possibleDuplicateOf are self-references for the refund
 * auto-cancel and twin-sniffer features (Phase 2).
 *
 * calendarEvidence caches the calendar event title used to suggest Business
 * (Phase 3 feature). On-device only — never synced to cloud verbatim.
 */
export const transactions = sqliteTable('transactions', {
  id: text('id').primaryKey(),
  accountId: text('account_id').references(() => accounts.id, { onDelete: 'set null' }),
  merchantId: text('merchant_id').references(() => merchants.id, { onDelete: 'set null' }),
  patternId: text('pattern_id').references(() => merchantPatterns.id, { onDelete: 'set null' }),

  amount: integer('amount').notNull(), // paise (always positive)
  direction: text('direction').notNull(), // 'debit' | 'credit'

  categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
  bucket: text('bucket'), // 'personal' | 'business' | null
  code: text('code'), // optional Business code/tag (A1, B1, etc.)
  notes: text('notes'),

  occurredAt: integer('occurred_at').notNull(),
  source: text('source').notNull().default('manual'),
  status: text('status').notNull().default('confirmed'),

  refundPairId: text('refund_pair_id'),
  possibleDuplicateOf: text('possible_duplicate_of'),
  cashPoolSourceId: text('cash_pool_source_id').references(() => cashPoolEntries.id, {
    onDelete: 'set null',
  }),

  calendarEvidence: text('calendar_evidence'),
  voiceCaptured: integer('voice_captured').notNull().default(0),

  createdAt: integer('created_at').notNull().$defaultFn(() => Date.now()),
  updatedAt: integer('updated_at').notNull().$defaultFn(() => Date.now()),
});

/**
 * Per-category or per-bucket spending caps. Triggers 80% and 100% alerts.
 */
export const budgets = sqliteTable('budgets', {
  id: text('id').primaryKey(),
  scopeType: text('scope_type').notNull(), // 'category' | 'bucket'
  scopeId: text('scope_id').notNull(), // category_id, or 'personal' | 'business'
  monthlyLimit: integer('monthly_limit').notNull(), // paise
  alertAt80: integer('alert_at_80').notNull().default(1),
  alertAt100: integer('alert_at_100').notNull().default(1),
  isActive: integer('is_active').notNull().default(1),
  createdAt: integer('created_at').notNull().$defaultFn(() => Date.now()),
  updatedAt: integer('updated_at').notNull().$defaultFn(() => Date.now()),
});

/**
 * Refund pairs. Explicitly links a debit + credit so both stop counting
 * toward totals while remaining visible (strike-through) in the day list.
 */
export const refundPairs = sqliteTable('refund_pairs', {
  id: text('id').primaryKey(),
  debitTxnId: text('debit_txn_id')
    .notNull()
    .references(() => transactions.id, { onDelete: 'cascade' }),
  creditTxnId: text('credit_txn_id')
    .notNull()
    .references(() => transactions.id, { onDelete: 'cascade' }),
  pairedAt: integer('paired_at').notNull().$defaultFn(() => Date.now()),
});

// --- TS row types --------------------------------------------------

export type Account = typeof accounts.$inferSelect;
export type NewAccount = typeof accounts.$inferInsert;
export type Category = typeof categories.$inferSelect;
export type NewCategory = typeof categories.$inferInsert;
export type Merchant = typeof merchants.$inferSelect;
export type NewMerchant = typeof merchants.$inferInsert;
export type MerchantPattern = typeof merchantPatterns.$inferSelect;
export type NewMerchantPattern = typeof merchantPatterns.$inferInsert;
export type Transaction = typeof transactions.$inferSelect;
export type NewTransaction = typeof transactions.$inferInsert;
export type CashPoolEntry = typeof cashPoolEntries.$inferSelect;
export type Budget = typeof budgets.$inferSelect;
export type RefundPair = typeof refundPairs.$inferSelect;

// Silence "sql is unused" if no migration references it directly.
void sql;
