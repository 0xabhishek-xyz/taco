/**
 * Fire a local notification when a pending transaction needs review.
 *
 * Day 5 of Phase 2 (sub-batch 2) wires inline notification actions
 * ("got it" / "not mine") via Notifications.setNotificationCategoryAsync.
 * For now this is a tap-to-open notification.
 */
import * as Notifications from 'expo-notifications';

import { type Bank } from '@lib/db/schema';
import { formatINR } from '@lib/utils/inr';
import { log } from '@lib/utils/log';

import { PENDING_CHANNEL } from './setup';

export async function fireConfirmNotification(input: {
  amount: number;
  merchantHint: string | null;
  bank: Bank;
}) {
  try {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: `${formatINR(input.amount)} ${input.bank}`,
        body: input.merchantHint
          ? `${input.merchantHint} — tap to confirm`
          : 'tap to confirm transaction',
        data: { kind: 'pending-confirm' },
        categoryIdentifier: PENDING_CHANNEL,
      },
      trigger: null, // fire immediately
    });
  } catch (err) {
    log.error('notifications: fire failed', err instanceof Error ? err : undefined);
  }
}
