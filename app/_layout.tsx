import '../global.css';

import {
  Quicksand_400Regular,
  Quicksand_500Medium,
  Quicksand_600SemiBold,
  Quicksand_700Bold,
  useFonts,
} from '@expo-google-fonts/quicksand';
import { BottomSheetModalProvider } from '@gorhom/bottom-sheet';
import { QueryClientProvider } from '@tanstack/react-query';
import { useMigrations } from 'drizzle-orm/expo-sqlite/migrator';
import * as Notifications from 'expo-notifications';
import { Slot, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { initNotifications } from '@features/notifications/setup';
import { usePendingCount } from '@features/transactions/hooks';
import { db, seedStarterCategories } from '@lib/db';
import { queryClient } from '@lib/query';
import { useAuth } from '@lib/stores/auth';
import { useLock } from '@lib/stores/lock';
import { tokens } from '@lib/theme/tokens';
import { log } from '@lib/utils/log';

import { ErrorBoundary } from '@components/ErrorBoundary';

import migrations from '../drizzle/migrations';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

const AUTO_LAUNCH_PENDING_THRESHOLD = 3;

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <BottomSheetModalProvider>
            <ErrorBoundary>
              <StatusBar style="dark" backgroundColor={tokens.color.bg} />
              <BootGate />
            </ErrorBoundary>
          </BottomSheetModalProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

function BootGate() {
  const [fontsLoaded] = useFonts({
    Quicksand_400Regular,
    Quicksand_500Medium,
    Quicksand_600SemiBold,
    Quicksand_700Bold,
  });

  const { success: migrationsOk, error: migrationsError } = useMigrations(db, migrations);

  const authInitializing = useAuth((s) => s.initializing);
  const session = useAuth((s) => s.session);
  const bootstrapAuth = useAuth((s) => s.bootstrap);

  const lockInitialized = useLock((s) => s.initialized);
  const isLocked = useLock((s) => s.isLocked);
  const canUseBiometric = useLock((s) => s.canUseBiometric);
  const initializeLock = useLock((s) => s.initialize);

  const { data: pendingCount } = usePendingCount();
  const router = useRouter();
  const segments = useSegments();
  const autoLaunchedRef = useRef(false);

  // One-shot init: auth + lock + notifications
  useEffect(() => {
    void bootstrapAuth();
    void initializeLock();
    void initNotifications();
  }, [bootstrapAuth, initializeLock]);

  // Notification tap handler — route to Stack when user taps a pending-confirm.
  useEffect(() => {
    const sub = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as { kind?: string };
      if (data.kind === 'pending-confirm') {
        router.replace('/(tabs)/stack');
      }
    });
    return () => sub.remove();
  }, [router]);

  // Seed starters
  useEffect(() => {
    if (!migrationsOk) return;
    seedStarterCategories()
      .then(() => log.info('seed: starter categories ready'))
      .catch((err: unknown) =>
        log.error('seed: starter categories failed', err instanceof Error ? err : undefined),
      );
  }, [migrationsOk]);

  const ready = fontsLoaded && migrationsOk && !authInitializing && lockInitialized;

  useEffect(() => {
    if (ready || migrationsError) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [ready, migrationsError]);

  // Route gating
  useEffect(() => {
    if (!ready) return;

    const inAuthGroup = segments[0] === '(auth)';
    const onLockScreen = segments[0] === 'lock';

    // 1. Not authed?
    if (!session) {
      if (!inAuthGroup) router.replace('/(auth)/sign-in');
      return;
    }

    // 2. Locked?
    if (canUseBiometric && isLocked) {
      if (!onLockScreen) router.replace('/lock');
      return;
    }

    // 3. Bounce out of auth/lock once authed + unlocked
    if (inAuthGroup || onLockScreen) {
      router.replace('/(tabs)/day');
      return;
    }

    // 4. Auto-launch Pending Stack if ≥3 pending and we haven't already done it this session
    if (
      !autoLaunchedRef.current &&
      (pendingCount ?? 0) >= AUTO_LAUNCH_PENDING_THRESHOLD &&
      segments[0] === '(tabs)' &&
      segments[1] !== 'stack'
    ) {
      autoLaunchedRef.current = true;
      router.replace('/(tabs)/stack');
    }
  }, [ready, session, isLocked, canUseBiometric, segments, router, pendingCount]);

  if (migrationsError) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: 24,
          backgroundColor: tokens.color.bg,
        }}
      >
        <Text
          style={{
            fontFamily: 'Quicksand_700Bold',
            fontSize: 18,
            color: tokens.color.roseDeep,
            textAlign: 'center',
          }}
        >
          database setup failed
        </Text>
        <Text
          style={{
            fontFamily: 'Quicksand_500Medium',
            fontSize: 12,
            color: tokens.color.inkMid,
            textAlign: 'center',
            marginTop: 12,
          }}
        >
          {migrationsError.message}
        </Text>
      </View>
    );
  }

  if (!ready) return null;

  return <Slot />;
}
