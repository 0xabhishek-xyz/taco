import type { Config } from 'drizzle-kit';

/**
 * Drizzle Kit config — Taco.
 *
 * Schema lives in lib/db/schema.ts. Migrations are written to drizzle/
 * (committed to git, loaded at app start via babel-plugin-inline-import).
 *
 * Workflow:
 *   1. Edit lib/db/schema.ts
 *   2. Run: npm run db:generate
 *   3. Drizzle Kit writes a new SQL file to drizzle/ and updates meta/
 *   4. App auto-runs new migrations on next start via useMigrations()
 */
export default {
  schema: './lib/db/schema.ts',
  out: './drizzle',
  dialect: 'sqlite',
  driver: 'expo',
} satisfies Config;
