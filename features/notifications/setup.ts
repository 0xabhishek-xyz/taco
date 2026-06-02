/**
 * Notification permissions + Android channels.
 *
 * Call once at app start. Idempotent.
 */
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { log } from '@lib/utils/log';

export const PENDING_CHANNEL = 'pending-confirm';

export async function initNotifications(): Promise<{
  permission: 'granted' | 'denied' | 'undetermined';
}> {
  // 1. Android channels first (required for any notification to land on Android 8+)
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(PENDING_CHANNEL, {
      name: 'transaction confirms',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 80, 40, 80],
      lightColor: '#FF6E33',
      sound: 'default',
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
    });
  }

  // 2. Display behaviour while app is foregrounded
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: true,
    }),
  });

  // 3. Permission
  const existing = await Notifications.getPermissionsAsync();
  if (existing.status === 'granted') {
    return { permission: 'granted' };
  }

  const requested = await Notifications.requestPermissionsAsync();
  log.info('notifications: permission', { status: requested.status });
  return { permission: requested.status as 'granted' | 'denied' | 'undetermined' };
}
