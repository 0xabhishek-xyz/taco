import type { Session, User } from '@supabase/supabase-js';
import { create } from 'zustand';

import { supabase } from '@lib/supabase';
import { log } from '@lib/utils/log';

/**
 * Auth store — wraps Supabase session in Zustand.
 *
 * Subscribes to onAuthStateChange on bootstrap; updates `session` and `user`
 * automatically when sign-in / sign-out / token-refresh happen anywhere.
 *
 * Day 5: email + password only. Day 5 deliberately omits OTP, Google Sign-In,
 * and password reset — they're explicitly dropped from the personal build.
 */
export interface AuthState {
  session: Session | null;
  user: User | null;
  initializing: boolean;

  bootstrap(): Promise<void>;
  signIn(email: string, password: string): Promise<{ error: string | null }>;
  signUp(email: string, password: string): Promise<{ error: string | null }>;
  signOut(): Promise<void>;
}

export const useAuth = create<AuthState>((set) => ({
  session: null,
  user: null,
  initializing: true,

  async bootstrap() {
    const { data, error } = await supabase.auth.getSession();
    if (error) log.error('auth: getSession failed', error);

    set({
      session: data.session,
      user: data.session?.user ?? null,
      initializing: false,
    });

    supabase.auth.onAuthStateChange((event, session) => {
      log.info(`auth: state change → ${event}`);
      set({ session, user: session?.user ?? null });
    });
  },

  async signIn(email, password) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) log.warn('auth: signIn failed', { message: error.message });
    return { error: error?.message ?? null };
  },

  async signUp(email, password) {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) log.warn('auth: signUp failed', { message: error.message });
    return { error: error?.message ?? null };
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) log.error('auth: signOut failed', error);
  },
}));
