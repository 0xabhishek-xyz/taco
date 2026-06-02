/**
 * Public surface of the local DB module.
 *
 *   import { db, schema, seedStarterCategories } from '@lib/db';
 */
export { db, sqlite, type Db } from './client';
export * as schema from './schema';
export { seedStarterCategories } from './seed';
