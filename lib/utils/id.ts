import * as Crypto from 'expo-crypto';

/**
 * Generate a new id for a local row.
 *
 * Uses expo-crypto for a UUID v4. We generate ids client-side so the row
 * has a stable id before it's synced to Supabase (where the same id is used).
 */
export const newId = (): string => Crypto.randomUUID();
