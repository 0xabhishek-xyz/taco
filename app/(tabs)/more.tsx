import { useRouter } from 'expo-router';
import {
  Bank,
  CreditCard,
  FileText,
  Info,
  Lock,
  ShieldCheck,
  SignOut,
  Tag,
  TestTube,
  User,
} from 'phosphor-react-native';
import { Alert, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAccounts } from '@features/accounts/hooks';
import { useCategories } from '@features/categories/hooks';
import { useAuth } from '@lib/stores/auth';
import { tokens } from '@lib/theme/tokens';

import { ListRow } from '@components/ui/ListRow';

/**
 * More tab — Settings hub. Phase 1 Design Brief §3.10.
 *
 *   Profile card
 *   ─── MONEY ───
 *     Accounts
 *     Categories
 *   ─── APP ───
 *     App lock
 *   ─── DATA ───  (Phase 4)
 *     Export to CSV (disabled)
 *   ─── ABOUT ───
 *     Privacy
 *     About taco
 *     Sign out
 */
export default function MoreScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();
  const { data: accounts } = useAccounts();
  const { data: cats } = useCategories();

  const accountCount = accounts?.length ?? 0;
  const starterCount = (cats ?? []).filter((c) => c.isStarter).length;
  const customCount = (cats ?? []).filter((c) => !c.isStarter).length;

  const confirmSignOut = () => {
    Alert.alert('sign out?', 'you can sign back in any time.', [
      { text: 'cancel', style: 'cancel' },
      { text: 'sign out', style: 'destructive', onPress: () => void signOut() },
    ]);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 100 }}>
        {/* Profile card */}
        <View
          style={{
            backgroundColor: tokens.color.card,
            borderRadius: tokens.radius.xl,
            padding: 20,
            borderWidth: 1,
            borderColor: tokens.color.hairline,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 14,
            marginBottom: 24,
          }}
        >
          <View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: tokens.color.mintTint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <User size={24} color={tokens.color.mintDeep} weight="fill" />
          </View>
          <View style={{ flex: 1 }}>
            <Text
              style={{ fontFamily: 'Quicksand_700Bold', fontSize: 16, color: tokens.color.ink }}
            >
              {user?.email?.split('@')[0]?.toLowerCase() ?? 'you'}
            </Text>
            <Text
              style={{
                marginTop: 2,
                fontFamily: 'Quicksand_500Medium',
                fontSize: 12,
                color: tokens.color.inkSoft,
              }}
              numberOfLines={1}
            >
              {user?.email ?? 'signed in'}
            </Text>
          </View>
        </View>

        <SectionHeader>MONEY</SectionHeader>
        <ListRow
          customLeft={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: tokens.radius.md,
                backgroundColor: tokens.color.mintTint,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Bank size={20} color={tokens.color.mintDeep} weight="fill" />
            </View>
          }
          title="accounts"
          subtitle={`${accountCount} account${accountCount === 1 ? '' : 's'}`}
          onPress={() => router.push('/settings/accounts')}
        />
        <ListRow
          customLeft={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: tokens.radius.md,
                backgroundColor: tokens.color.orangeSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Tag size={20} color={tokens.color.orangeDeep} weight="fill" />
            </View>
          }
          title="categories"
          subtitle={`${starterCount} starter${customCount ? ` + ${customCount} custom` : ''}`}
          onPress={() => router.push('/settings/categories')}
        />

        <SectionHeader>APP</SectionHeader>
        <ListRow
          customLeft={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: tokens.radius.md,
                backgroundColor: '#D9E8E6',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Lock size={20} color={tokens.color.teal} weight="fill" />
            </View>
          }
          title="app lock"
          subtitle="biometric"
          onPress={() => router.push('/settings/app-lock')}
        />

        <SectionHeader>DATA</SectionHeader>
        <ListRow
          customLeft={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: tokens.radius.md,
                backgroundColor: tokens.color.hairlineSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <FileText size={20} color={tokens.color.inkSoft} weight="fill" />
            </View>
          }
          title="export to CSV"
          subtitle="coming phase 4"
          showChevron={false}
        />

        <SectionHeader>DEVELOPER</SectionHeader>
        <ListRow
          customLeft={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: tokens.radius.md,
                backgroundColor: tokens.color.orangeSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <TestTube size={20} color={tokens.color.orangeDeep} weight="fill" />
            </View>
          }
          title="parser test"
          subtitle="simulate an SMS in the pipeline"
          onPress={() => router.push('/settings/parser-test')}
        />

        <SectionHeader>ABOUT</SectionHeader>
        <ListRow
          customLeft={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: tokens.radius.md,
                backgroundColor: '#D8E0D6',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShieldCheck size={20} color={tokens.color.businessDeep} weight="fill" />
            </View>
          }
          title="privacy"
          subtitle="on-device parsing, encrypted sync"
          showChevron={false}
        />
        <ListRow
          customLeft={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: tokens.radius.md,
                backgroundColor: tokens.color.hairlineSoft,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Info size={20} color={tokens.color.ink} weight="fill" />
            </View>
          }
          title="about taco"
          subtitle="v0.0.1"
          showChevron={false}
        />
        <ListRow
          customLeft={
            <View
              style={{
                width: 36,
                height: 36,
                borderRadius: tokens.radius.md,
                backgroundColor: '#F8E2E2',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <SignOut size={20} color={tokens.color.roseDeep} weight="bold" />
            </View>
          }
          title="sign out"
          destructive
          showChevron={false}
          onPress={confirmSignOut}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <Text
      style={{
        fontFamily: 'Quicksand_700Bold',
        fontSize: 10,
        color: tokens.color.inkSoft,
        letterSpacing: 1.5,
        marginTop: 16,
        marginBottom: 8,
        paddingHorizontal: 4,
      }}
    >
      {children}
    </Text>
  );
}

// Silence "unused" — staged for Phase 2 (account-tied transactions).
void CreditCard;
