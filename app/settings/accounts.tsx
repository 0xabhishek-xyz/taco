import { useRouter } from 'expo-router';
import { ArrowLeft, Bank, Plus } from 'phosphor-react-native';
import { FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAccounts } from '@features/accounts/hooks';
import { tokens } from '@lib/theme/tokens';

import { ListRow } from '@components/ui/ListRow';

export default function AccountsScreen() {
  const router = useRouter();
  const { data: accounts } = useAccounts();

  const list = accounts ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top']}>
      {/* App bar */}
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
          accounts
        </Text>
        <Pressable
          onPress={() => router.push('/settings/account-edit')}
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: tokens.color.orange,
          }}
        >
          <Plus size={18} color="white" weight="bold" />
        </Pressable>
      </View>

      <FlatList
        data={list}
        keyExtractor={(a) => a.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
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
            title={item.nickname}
            subtitle={`${item.bank}${item.last4 ? ` ••${item.last4}` : ''}${
              item.defaultBucket ? ` · default ${item.defaultBucket}` : ''
            }`}
            onPress={() => router.push(`/settings/account-edit?id=${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 64 }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: tokens.color.mintTint,
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: 12,
              }}
            >
              <Bank size={28} color={tokens.color.mintDeep} weight="fill" />
            </View>
            <Text
              style={{ fontFamily: 'Quicksand_700Bold', fontSize: 16, color: tokens.color.ink }}
            >
              no accounts yet
            </Text>
            <Text
              style={{
                marginTop: 4,
                fontFamily: 'Quicksand_500Medium',
                fontSize: 12,
                color: tokens.color.inkSoft,
              }}
            >
              add your hdfc / sbi accounts so taco knows which is which.
            </Text>
            <Pressable
              onPress={() => router.push('/settings/account-edit')}
              style={{
                marginTop: 20,
                backgroundColor: tokens.color.orange,
                borderRadius: 999,
                paddingHorizontal: 24,
                paddingVertical: 12,
              }}
            >
              <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 13, color: 'white' }}>
                add your first account
              </Text>
            </Pressable>
          </View>
        }
      />
    </SafeAreaView>
  );
}
