import { useRouter } from 'expo-router';
import { ArrowLeft } from 'phosphor-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useInsertCategory } from '@features/categories/hooks';
import { categoryColor } from '@lib/theme/categoryColors';
import { tokens } from '@lib/theme/tokens';

import { IconTile } from '@components/ui/IconTile';

const ICON_CHOICES = [
  'fork-knife',
  'car',
  'gas-pump',
  'television',
  'file-text',
  'shopping-cart',
  'package',
  'coins',
  'briefcase',
  'heart',
  'sparkle',
  'game-controller',
  'airplane',
  'shopping-bag',
  'dots-three-circle',
];

const COLOR_CHOICES = ['mint', 'orange', 'rose', 'ink', 'teal', 'personal', 'business'];

export default function CategoryEditScreen() {
  const router = useRouter();
  const insertMut = useInsertCategory();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('dots-three-circle');
  const [colorToken, setColor] = useState('ink');
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    if (!name.trim()) {
      setError('give your category a name');
      return;
    }
    setError(null);
    try {
      await insertMut.mutateAsync({
        name: name.trim(),
        icon,
        colorToken,
        isBusinessFriendly: 1,
      });
      router.back();
    } catch {
      setError('a category with that name already exists');
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top', 'bottom']}>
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
          new category
        </Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, paddingTop: 12 }}
        keyboardShouldPersistTaps="handled"
      >
        {/* Live preview */}
        <View style={{ alignItems: 'center', paddingVertical: 12 }}>
          <IconTile iconName={icon} colorToken={colorToken} size={60} />
          <Text
            style={{
              marginTop: 8,
              fontFamily: 'Quicksand_700Bold',
              fontSize: 14,
              color: tokens.color.ink,
            }}
          >
            {name.toLowerCase() || 'preview'}
          </Text>
        </View>

        <Section title="NAME">
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="name your category"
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
        </Section>

        <Section title="PICK AN ICON">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ICON_CHOICES.map((iconName) => (
              <Pressable
                key={iconName}
                onPress={() => setIcon(iconName)}
                style={{
                  padding: 4,
                  borderRadius: tokens.radius.md,
                  borderWidth: icon === iconName ? 2 : 0,
                  borderColor: icon === iconName ? tokens.color.orange : 'transparent',
                }}
              >
                <IconTile iconName={iconName} colorToken={colorToken} size={40} />
              </Pressable>
            ))}
          </View>
        </Section>

        <Section title="PICK A COLOR">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
            {COLOR_CHOICES.map((c) => {
              const { bg, fg } = categoryColor(c);
              const selected = colorToken === c;
              return (
                <Pressable
                  key={c}
                  onPress={() => setColor(c)}
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 20,
                    backgroundColor: bg,
                    borderWidth: selected ? 2 : 1,
                    borderColor: selected ? tokens.color.orange : tokens.color.hairline,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: fg }} />
                </Pressable>
              );
            })}
          </View>
        </Section>

        {error ? (
          <Text
            style={{
              fontFamily: 'Quicksand_500Medium',
              fontSize: 12,
              color: tokens.color.roseDeep,
              marginTop: 12,
            }}
          >
            {error}
          </Text>
        ) : null}
      </ScrollView>

      <View
        style={{
          paddingHorizontal: 20,
          paddingBottom: 16,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: tokens.color.hairline,
        }}
      >
        <Pressable
          onPress={handleSave}
          disabled={insertMut.isPending}
          style={{
            backgroundColor: tokens.color.orange,
            borderRadius: 999,
            paddingVertical: 16,
            alignItems: 'center',
            opacity: insertMut.isPending ? 0.7 : 1,
          }}
        >
          {insertMut.isPending ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 15, color: 'white' }}>
              create category
            </Text>
          )}
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginBottom: 24 }}>
      <Text
        style={{
          fontFamily: 'Quicksand_700Bold',
          fontSize: 10,
          color: tokens.color.inkSoft,
          letterSpacing: 1.5,
          marginBottom: 8,
        }}
      >
        {title}
      </Text>
      {children}
    </View>
  );
}
