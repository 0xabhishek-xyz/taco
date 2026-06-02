import { useRouter } from 'expo-router';
import { ArrowLeft, Plus } from 'phosphor-react-native';
import { useState } from 'react';
import { Alert, FlatList, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCategories, useDeleteCategory } from '@features/categories/hooks';
import { tokens } from '@lib/theme/tokens';

import { ListRow } from '@components/ui/ListRow';

type Tab = 'starter' | 'custom';

export default function CategoriesScreen() {
  const router = useRouter();
  const { data: cats } = useCategories();
  const deleteMut = useDeleteCategory();
  const [tab, setTab] = useState<Tab>('starter');

  const starter = (cats ?? []).filter((c) => c.isStarter);
  const custom = (cats ?? []).filter((c) => !c.isStarter);

  const list = tab === 'starter' ? starter : custom;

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
          categories
        </Text>
        <Pressable
          onPress={() => router.push('/settings/category-edit')}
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

      {/* Tab switcher */}
      <View style={{ flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 12 }}>
        <Tab label={`starter (${starter.length})`} active={tab === 'starter'} onPress={() => setTab('starter')} />
        <Tab label={`your custom (${custom.length})`} active={tab === 'custom'} onPress={() => setTab('custom')} />
      </View>

      <FlatList
        data={list}
        keyExtractor={(c) => c.id}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 32 }}
        renderItem={({ item }) => (
          <ListRow
            iconName={item.icon}
            colorToken={item.colorToken}
            title={item.name.toLowerCase()}
            showChevron={false}
            onLongPress={() => {
              if (item.isStarter) return;
              Alert.alert('delete category?', 'transactions keep their data; just the label goes.', [
                { text: 'cancel', style: 'cancel' },
                {
                  text: 'delete',
                  style: 'destructive',
                  onPress: () => deleteMut.mutate(item.id),
                },
              ]);
            }}
          />
        )}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 64 }}>
            <Text
              style={{ fontFamily: 'Quicksand_700Bold', fontSize: 16, color: tokens.color.ink }}
            >
              {tab === 'custom' ? 'no custom categories yet' : 'nothing here'}
            </Text>
            <Text
              style={{
                marginTop: 4,
                fontFamily: 'Quicksand_500Medium',
                fontSize: 12,
                color: tokens.color.inkSoft,
              }}
            >
              {tab === 'custom' ? 'tap + to create one' : ''}
            </Text>
          </View>
        }
      />

      {tab === 'custom' && list.length > 0 ? (
        <Text
          style={{
            textAlign: 'center',
            paddingHorizontal: 24,
            paddingBottom: 16,
            fontFamily: 'Quicksand_500Medium',
            fontSize: 10,
            color: tokens.color.inkFaint,
            letterSpacing: 1,
          }}
        >
          long-press a custom category to delete
        </Text>
      ) : null}
    </SafeAreaView>
  );
}

function Tab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        paddingVertical: 10,
        borderRadius: 999,
        backgroundColor: active ? tokens.color.orangeSoft : tokens.color.card,
        borderWidth: 1,
        borderColor: active ? tokens.color.orange : tokens.color.hairline,
        alignItems: 'center',
      }}
    >
      <Text
        style={{
          fontFamily: 'Quicksand_600SemiBold',
          fontSize: 12,
          color: active ? tokens.color.orangeDeep : tokens.color.ink,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
