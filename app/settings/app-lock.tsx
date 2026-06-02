import { useRouter } from 'expo-router';
import { ArrowLeft, Fingerprint, Info } from 'phosphor-react-native';
import { Switch, Text, View, Pressable } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useLock } from '@lib/stores/lock';
import { tokens } from '@lib/theme/tokens';

export default function AppLockScreen() {
  const router = useRouter();
  const canUseBiometric = useLock((s) => s.canUseBiometric);
  // For now, the toggle is informational — biometric is auto-on if device has it.
  // Phase 2 ships true opt-out + PIN fallback.

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top']}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 12,
          paddingVertical: 8,
        }}
      >
        <Pressable
          onPress={() => router.back()}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tokens.color.card,
            borderWidth: 1,
            borderColor: tokens.color.hairline,
          }}
        >
          <ArrowLeft size={18} color={tokens.color.ink} weight="bold" />
        </Pressable>
        <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 15, color: tokens.color.ink }}>
          app lock
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <View style={{ padding: 16 }}>
        <View
          style={{
            backgroundColor: tokens.color.card,
            borderRadius: tokens.radius.lg,
            borderWidth: 1,
            borderColor: tokens.color.hairline,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: tokens.color.mintTint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Fingerprint size={22} color={tokens.color.mintDeep} weight="regular" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{ fontFamily: 'Quicksand_700Bold', fontSize: 14, color: tokens.color.ink }}
            >
              biometric unlock
            </Text>
            <Text
              style={{
                marginTop: 2,
                fontFamily: 'Quicksand_500Medium',
                fontSize: 12,
                color: tokens.color.inkSoft,
              }}
            >
              {canUseBiometric ? 'fingerprint / face unlock' : 'no biometric on this device'}
            </Text>
          </View>
          <Switch
            value={canUseBiometric}
            disabled
            trackColor={{ true: tokens.color.orange, false: tokens.color.hairline }}
          />
        </View>

        <View
          style={{
            marginTop: 16,
            flexDirection: 'row',
            gap: 8,
            paddingHorizontal: 4,
          }}
        >
          <Info size={14} color={tokens.color.inkSoft} weight="regular" />
          <Text
            style={{
              flex: 1,
              fontFamily: 'Quicksand_500Medium',
              fontSize: 11,
              color: tokens.color.inkSoft,
              lineHeight: 16,
            }}
          >
            pin fallback + auto-lock timer ship in phase 2. for now, lock is
            on whenever your phone has biometric enrolled.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
