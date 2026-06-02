import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import 'react-native-url-polyfill/auto';

import type { Database } from './database.types';

/**
 * Taco — Supabase client.
 *
 * Cloud is the sync mirror; local SQLite (Drizzle) is the source of truth
 * for reads. Direct supabase.from() calls should be rare — prefer the
 * repository layer that writes locally first and queues for sync.
 *
 * Env vars (set in .env, prefix EXPO_PUBLIC_ exposes to client):
 *   EXPO_PUBLIC_SUPABASE_URL       — https://<project-ref>.supabase.co
 *   EXPO_PUBLIC_SUPABASE_ANON_KEY  — anon / publishable key (safe for clients)
 */

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  const missing = [!url && 'EXPO_PUBLIC_SUPABASE_URL', !anonKey && 'EXPO_PUBLIC_SUPABASE_ANON_KEY']
    .filter(Boolean)
    .join(', ');
  throw new Error(
    `Supabase env missing: ${missing}. Copy .env.example to .env and fill values.`,
  );
}

export const supabase = createClient<Database>(url, anonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false, // RN doesn't have URL-based auth callbacks
  },
});

// Silence "unused" lint on Constants if no caller imports it elsewhere yet.
void Constants;
