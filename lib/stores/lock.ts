import * as LocalAuthentication from 'expo-local-authentication';
import { create } from 'zustand';

import { log } from '@lib/utils/log';

/**
 * App lock store — biometric (fingerprint/face) gate.
 *
 * Day 5 ships biometric-only. PIN fallback lands in Phase 1 Week 2 (see
 * Taco_Phase1_Design_Brief.md §3.14). If the device has no biometric hardware
 * or no enrolled biometrics, lock is auto-disabled (single-user personal build).
 *
 * Lock state lifecycle:
 *   - On app cold start: isLocked = true (if biometric available)
 *   - On successful unlock(): isLocked = false
 *   - On app background → foreground after >5min: isLocked = true (Phase 1)
 */
export interface LockState {
  isLocked: boolean;
  canUseBiometric: boolean;
  initialized: boolean;

  initialize(): Promise<void>;
  unlock(): Promise<{ success: boolean; error: string | null }>;
  lock(): void;
}

export const useLock = create<LockState>((set) => ({
  isLocked: true,
  canUseBiometric: false,
  initialized: false,

  async initialize() {
    try {
      const hasHardware = await LocalAuthentication.hasHardwareAsync();
      const isEnrolled = await LocalAuthentication.isEnrolledAsync();
      const canUse = hasHardware && isEnrolled;

      // No biometric on device → don't lock at all (personal build).
      // Phase 1 Week 2 adds the PIN fallback path so we can still lock without biometric.
      set({
        canUseBiometric: canUse,
        isLocked: canUse,
        initialized: true,
      });

      log.info('lock: initialized', { canUseBiometric: canUse });
    } catch (err) {
      log.error('lock: initialize failed', err instanceof Error ? err : undefined);
      // Fail-open: better to give access than to soft-brick the app.
      set({ canUseBiometric: false, isLocked: false, initialized: true });
    }
  },

  async unlock() {
    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: 'Unlock Taco',
        cancelLabel: 'Cancel',
        disableDeviceFallback: false, // allow device PIN as fallback
      });

      if (result.success) {
        set({ isLocked: false });
        return { success: true, error: null };
      }

      const errorMsg =
        'error' in result && typeof result.error === 'string'
          ? result.error
          : 'Authentication cancelled';
      return { success: false, error: errorMsg };
    } catch (err) {
      log.error('lock: unlock failed', err instanceof Error ? err : undefined);
      return { success: false, error: 'unlock attempt failed' };
    }
  },

  lock() {
    set({ isLocked: true });
  },
}));
