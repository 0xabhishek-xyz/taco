import { X } from 'phosphor-react-native';
import { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCategories } from '@features/categories/hooks';
import type { Category } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';

import { IconTile } from '@components/ui/IconTile';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSelect: (cat: Category) => void;
}

export function CategoryPickerModal({ visible, onClose, onSelect }: Props) {
  const { data: cats } = useCategories();
  const [search, setSearch] = useState('');

  const filtered = (cats ?? []).filter((c) =>
    c.name.toLowerCase().includes(search.trim().toLowerCase()),
  );

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top', 'bottom']}>
        {/* Header */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingHorizontal: 16,
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: tokens.color.hairline,
            backgroundColor: tokens.color.bg,
          }}
        >
          <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 18, color: tokens.color.ink }}>
            pick a category
          </Text>
          <Pressable
            onPress={onClose}
            hitSlop={12}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: tokens.color.card,
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: tokens.color.hairline,
            }}
          >
            <X size={18} color={tokens.color.ink} weight="bold" />
          </Pressable>
        </View>

        {/* Search */}
        <View style={{ paddingHorizontal: 16, paddingTop: 12 }}>
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="search categories"
            placeholderTextColor={tokens.color.inkFaint}
            style={{
              backgroundColor: tokens.color.card,
              borderRadius: 999,
              borderWidth: 1,
              borderColor: tokens.color.hairline,
              paddingHorizontal: 18,
              paddingVertical: 12,
              fontFamily: 'Quicksand_500Medium',
              fontSize: 14,
              color: tokens.color.ink,
            }}
          />
        </View>

        {/* Grid */}
        <FlatList
          data={filtered}
          keyExtractor={(c) => c.id}
          numColumns={2}
          contentContainerStyle={{ padding: 12 }}
          columnWrapperStyle={{ gap: 12 }}
          ItemSeparatorComponent={() => <View style={{ height: 12 }} />}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => {
                onSelect(item);
                onClose();
              }}
              style={({ pressed }) => ({
                flex: 1,
                backgroundColor: tokens.color.card,
                borderRadius: tokens.radius.lg,
                borderWidth: 1,
                borderColor: tokens.color.hairline,
                padding: 16,
                alignItems: 'center',
                gap: 8,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <IconTile iconName={item.icon} colorToken={item.colorToken} size={48} />
              <Text
                style={{
                  fontFamily: 'Quicksand_600SemiBold',
                  fontSize: 13,
                  color: tokens.color.ink,
                  textAlign: 'center',
                }}
              >
                {item.name.toLowerCase()}
              </Text>
            </Pressable>
          )}
          ListEmptyComponent={
            <View style={{ alignItems: 'center', paddingTop: 64 }}>
              <Text
                style={{
                  fontFamily: 'Quicksand_500Medium',
                  fontSize: 13,
                  color: tokens.color.inkSoft,
                }}
              >
                no matches
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    </Modal>
  );
}
