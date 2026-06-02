import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, CaretRight, Trash } from 'phosphor-react-native';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCategories } from '@features/categories/hooks';
import {
  useDeleteTransaction,
  useTransaction,
  useUpdateTransaction,
} from '@features/transactions/hooks';
import type { Bucket, Category } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';
import { dayHeader, timeLabel } from '@lib/utils/dates';
import { formatINR, parseRupees } from '@lib/utils/inr';

import { CategoryPickerModal } from '@components/transaction/CategoryPickerModal';
import { BucketToggle } from '@components/ui/BucketToggle';
import { IconTile } from '@components/ui/IconTile';

/**
 * Transaction detail / edit screen — Phase 1 Design Brief §3.7.
 *
 * Full-screen, not a sheet. App bar: back + title + trash. Edit any field +
 * save changes. Delete confirms via system Alert.
 */
export default function TransactionEditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: txn, isLoading } = useTransaction(id);
  const { data: cats } = useCategories();
  const updateMut = useUpdateTransaction();
  const deleteMut = useDeleteTransaction();

  const [amount, setAmount] = useState('');
  const [notes, setNotes] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [bucket, setBucket] = useState<Bucket | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  // Hydrate form once txn loads
  useEffect(() => {
    if (!txn) return;
    setAmount((txn.amount / 100).toString());
    setNotes(txn.notes ?? '');
    setBucket(txn.bucket as Bucket | null);
    setCategory(cats?.find((c) => c.id === txn.categoryId) ?? null);
  }, [txn, cats]);

  const markDirty = () => setDirty(true);

  const handleSave = async () => {
    if (!txn) return;
    const paise = parseRupees(amount);
    if (paise <= 0) return;
    setSaving(true);
    await updateMut.mutateAsync({
      id: txn.id,
      patch: {
        amount: paise,
        notes: notes.trim() || null,
        categoryId: category?.id ?? null,
        bucket,
      },
    });
    setSaving(false);
    router.back();
  };

  const handleDelete = () => {
    if (!txn) return;
    Alert.alert('delete transaction?', 'this cannot be undone.', [
      { text: 'cancel', style: 'cancel' },
      {
        text: 'delete',
        style: 'destructive',
        onPress: async () => {
          await deleteMut.mutateAsync(txn.id);
          router.back();
        },
      },
    ]);
  };

  if (isLoading || !txn) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top', 'bottom']}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={tokens.color.inkSoft} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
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
          <Text
            style={{ fontFamily: 'Quicksand_700Bold', fontSize: 15, color: tokens.color.ink }}
          >
            edit transaction
          </Text>
          <Pressable
            onPress={handleDelete}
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
            <Trash size={18} color={tokens.color.roseDeep} weight="bold" />
          </Pressable>
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          {/* Hero card */}
          <View
            style={{
              backgroundColor: tokens.color.card,
              borderRadius: tokens.radius.xl,
              padding: 20,
              borderWidth: 1,
              borderColor: tokens.color.hairline,
              marginTop: 8,
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {category ? (
                <IconTile iconName={category.icon} colorToken={category.colorToken} size={48} />
              ) : null}
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    fontFamily: 'Quicksand_600SemiBold',
                    fontSize: 13,
                    color: tokens.color.ink,
                  }}
                >
                  {notes || category?.name || 'transaction'}
                </Text>
                <Text
                  style={{
                    marginTop: 2,
                    fontFamily: 'Quicksand_500Medium',
                    fontSize: 11,
                    color: tokens.color.inkSoft,
                  }}
                >
                  {dayHeader(new Date(txn.occurredAt))} · {timeLabel(txn.occurredAt)}
                </Text>
              </View>
            </View>

            <Text
              style={{
                marginTop: 16,
                fontFamily: 'Quicksand_700Bold',
                fontSize: 10,
                color: tokens.color.inkSoft,
                letterSpacing: 1.5,
              }}
            >
              AMOUNT
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Text
                style={{
                  fontFamily: 'Quicksand_700Bold',
                  fontSize: 32,
                  color: tokens.color.ink,
                }}
              >
                ₹
              </Text>
              <TextInput
                value={amount}
                onChangeText={(t) => {
                  setAmount(t);
                  markDirty();
                }}
                inputMode="decimal"
                keyboardType="decimal-pad"
                style={{
                  flex: 1,
                  fontFamily: 'Quicksand_700Bold',
                  fontSize: 32,
                  color: tokens.color.ink,
                  paddingVertical: 0,
                  fontVariant: ['tabular-nums'],
                }}
              />
            </View>
            <Text
              style={{
                marginTop: 2,
                fontFamily: 'Quicksand_500Medium',
                fontSize: 11,
                color: tokens.color.inkSoft,
              }}
            >
              = {formatINR(parseRupees(amount))}
            </Text>
          </View>

          {/* Bucket */}
          <Section title="BUCKET">
            <BucketToggle
              value={bucket}
              onChange={(b) => {
                setBucket(b);
                markDirty();
              }}
            />
          </Section>

          {/* Category */}
          <Section title="CATEGORY">
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingVertical: 8,
              }}
            >
              {category ? (
                <>
                  <IconTile iconName={category.icon} colorToken={category.colorToken} size={36} />
                  <Text
                    style={{
                      flex: 1,
                      fontFamily: 'Quicksand_600SemiBold',
                      fontSize: 14,
                      color: tokens.color.ink,
                    }}
                  >
                    {category.name.toLowerCase()}
                  </Text>
                </>
              ) : (
                <Text
                  style={{
                    flex: 1,
                    fontFamily: 'Quicksand_500Medium',
                    fontSize: 14,
                    color: tokens.color.inkSoft,
                  }}
                >
                  + pick a category
                </Text>
              )}
              <CaretRight size={16} color={tokens.color.inkSoft} weight="bold" />
            </Pressable>
          </Section>

          {/* Notes */}
          <Section title="NOTES">
            <TextInput
              value={notes}
              onChangeText={(t) => {
                setNotes(t);
                markDirty();
              }}
              multiline
              placeholder="merchant or note"
              placeholderTextColor={tokens.color.inkFaint}
              style={{
                fontFamily: 'Quicksand_500Medium',
                fontSize: 14,
                color: tokens.color.ink,
                paddingVertical: 6,
                minHeight: 36,
              }}
            />
          </Section>
        </ScrollView>

        {/* Sticky save */}
        <View
          style={{
            paddingHorizontal: 20,
            paddingBottom: 16,
            paddingTop: 8,
            borderTopWidth: 1,
            borderTopColor: tokens.color.hairline,
            backgroundColor: tokens.color.bg,
          }}
        >
          <Pressable
            onPress={handleSave}
            disabled={!dirty || saving}
            style={{
              backgroundColor: !dirty ? tokens.color.hairline : tokens.color.orange,
              borderRadius: 999,
              paddingVertical: 16,
              alignItems: 'center',
            }}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text
                style={{
                  fontFamily: 'Quicksand_700Bold',
                  fontSize: 15,
                  color: !dirty ? tokens.color.inkSoft : 'white',
                }}
              >
                {dirty ? 'save changes' : 'no changes'}
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>

      <CategoryPickerModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={(c) => {
          setCategory(c);
          markDirty();
        }}
      />
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={{ marginTop: 20 }}>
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
