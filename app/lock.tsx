import { Fingerprint } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import { Image as RNImage, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLock } from '@lib/stores/lock';
import { tokens } from '@lib/theme/tokens';

/**
 * App lock screen — Phase 1 Design Brief §3.4.
 *
 *   • full-screen teal-deep bg
 *   • centered Taco logo at top
 *   • big rounded fingerprint icon (64px, mint)
 *   • "Unlock Taco" white headline
 *   • "Touch the fingerprint sensor" mint-light hint
 *   • Primary CTA: trigger biometric prompt
 *   • Phase 1 Week 2: secondary "Use PIN instead" button
 */
export default function LockScreen() {
  const unlock = useLock((s) => s.unlock);
  const canUseBiometric = useLock((s) => s.canUseBiometric);
  const [error, setError] = useState<string | null>(null);

  // Auto-fire the biometric prompt on mount.
  useEffect(() => {
    if (canUseBiometric) {
      void handleUnlock();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUnlock = async () => {
    setError(null);
    const result = await unlock();
    if (!result.success && result.error) {
      setError(result.error);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.tealDeep }} edges={['top', 'bottom']}>
      <View style={{ flex: 1, alignItems: 'center', paddingHorizontal: 24 }}>
        {/* Logo at top */}
        <View style={{ marginTop: 64, alignItems: 'center' }}>
          <RNImage
            source={require('@/assets/logo.png')}
            style={{ width: 80, height: 80, tintColor: tokens.color.bg }}
            resizeMode="contain"
          />
          <Text
            style={{
              marginTop: 8,
              color: tokens.color.mintLight,
              fontFamily: 'Quicksand_600SemiBold',
              fontSize: 14,
              letterSpacing: 2,
            }}
          >
            TACO
          </Text>
        </View>

        {/* Fingerprint icon + copy */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <Pressable
            onPress={handleUnlock}
            style={({ pressed }) => ({
              width: 120,
              height: 120,
              borderRadius: 60,
              backgroundColor: pressed ? tokens.color.teal : tokens.color.tealSoft,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: tokens.color.teal,
            })}
            accessibilityRole="button"
            accessibilityLabel="unlock with biometric"
          >
            <Fingerprint size={64} color={tokens.color.mint} weight="regular" />
          </Pressable>

          <Text
            style={{
              marginTop: 32,
              color: tokens.color.bg,
              fontFamily: 'Quicksand_700Bold',
              fontSize: 22,
            }}
          >
            unlock taco
          </Text>
          <Text
            style={{
              marginTop: 8,
              color: tokens.color.mintLight,
              fontFamily: 'Quicksand_500Medium',
              fontSize: 13,
              textAlign: 'center',
            }}
          >
            {canUseBiometric
              ? 'touch the fingerprint sensor'
              : 'no biometric set up on this device'}
          </Text>

          {error ? (
            <Text
              style={{
                marginTop: 16,
                color: tokens.color.rose,
                fontFamily: 'Quicksand_500Medium',
                fontSize: 12,
              }}
            >
              {error}
            </Text>
          ) : null}
        </View>

        {/* Bottom: try-again CTA (PIN fallback comes Phase 1 Week 2) */}
        <View style={{ marginBottom: 32, width: '100%' }}>
          <Pressable
            onPress={handleUnlock}
            style={{
              borderWidth: 1,
              borderColor: tokens.color.teal,
              borderRadius: 999,
              paddingVertical: 14,
              alignItems: 'center',
              backgroundColor: 'transparent',
            }}
          >
            <Text
              style={{
                color: tokens.color.bg,
                fontFamily: 'Quicksand_600SemiBold',
                fontSize: 14,
              }}
            >
              try again
            </Text>
          </Pressable>
        </View>
      </View>
    </SafeAreaView>
  );
}
