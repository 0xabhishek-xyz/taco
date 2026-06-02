import BottomSheet, {
  BottomSheetBackdrop,
  type BottomSheetBackdropProps,
  BottomSheetScrollView,
} from '@gorhom/bottom-sheet';
import { CaretRight, Sparkle, X } from 'phosphor-react-native';
import { forwardRef, useCallback, useImperativeHandle, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';

import { useCategories } from '@features/categories/hooks';
import { merchantRepo } from '@features/merchants/repository';
import { useMerchantSuggestion } from '@features/merchants/hooks';
import { useInsertTransaction } from '@features/transactions/hooks';
import type { Bucket, Category, Transaction } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';
import { dayHeader } from '@lib/utils/dates';
import { formatINR, parseRupees } from '@lib/utils/inr';
import { log } from '@lib/utils/log';

import { BucketToggle } from '@components/ui/BucketToggle';
import { IconTile } from '@components/ui/IconTile';

import { CategoryPickerModal } from './CategoryPickerModal';

export interface ManualEntrySheetRef {
  open(): void;
  close(): void;
}

interface Props {
  onSaved?: (t: Transaction) => void;
}

export const ManualEntrySheet = forwardRef<ManualEntrySheetRef, Props>(function ManualEntrySheet(
  { onSaved },
  ref,
) {
  const sheetRef = useRef<BottomSheet>(null);
  const snapPoints = useMemo(() => ['90%'], []);

  useImperativeHandle(ref, () => ({
    open: () => sheetRef.current?.expand(),
    close: () => sheetRef.current?.close(),
  }));

  const insertMut = useInsertTransaction();
  const { data: cats } = useCategories();

  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [bucket, setBucket] = useState<Bucket | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  // Merchant memory suggestion (looked up live as user types)
  const { data: suggestion } = useMerchantSuggestion(merchant);

  const suggestionCategory = useMemo(() => {
    if (!suggestion?.pattern.categoryId) return null;
    return cats?.find((c) => c.id === suggestion.pattern.categoryId) ?? null;
  }, [suggestion, cats]);

  const applySuggestion = useCallback(() => {
    if (!suggestion) return;
    if (suggestionCategory) setCategory(suggestionCategory);
    if (suggestion.pattern.bucket)
      setBucket(suggestion.pattern.bucket as Bucket);
  }, [suggestion, suggestionCategory]);

  const reset = useCallback(() => {
    setAmount('');
    setMerchant('');
    setCategory(null);
    setBucket(null);
    setNotes('');
    setError(null);
  }, []);

  const handleSave = useCallback(
    async (keepOpen: boolean) => {
      Keyboard.dismiss();
      const paise = parseRupees(amount);
      if (paise <= 0) {
        setError('amount is required');
        return;
      }
      if (!bucket) {
        setError('pick personal or business');
        return;
      }
      setError(null);

      try {
        // Persist the merchant (so memory works next time)
        let merchantId: string | null = null;
        if (merchant.trim().length >= 2) {
          const m = await merchantRepo.findOrCreateMerchant(merchant);
          merchantId = m.id;
        }

        const inserted = await insertMut.mutateAsync({
          amount: paise,
          direction: 'debit',
          categoryId: category?.id ?? null,
          bucket,
          merchantId,
          notes: notes.trim() || null,
          occurredAt: Date.now(),
          source: 'manual',
          status: 'confirmed',
        });

        // Record the pattern so it suggests next time
        if (merchantId) {
          await merchantRepo.recordConfirmation({
            merchantId,
            accountId: null,
            categoryId: category?.id ?? null,
            bucket,
          });
        }

        onSaved?.(inserted);
        reset();
        if (!keepOpen) {
          sheetRef.current?.close();
        }
      } catch (err) {
        log.error('manual entry save failed', err);
        setError('could not save — please try again');
      }
    },
    [amount, bucket, category?.id, insertMut, merchant, notes, onSaved, reset],
  );

  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={0.4}
        pressBehavior="close"
      />
    ),
    [],
  );

  return (
    <>
      <BottomSheet
        ref={sheetRef}
        index={-1}
        snapPoints={snapPoints}
        enablePanDownToClose
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: tokens.color.card, borderRadius: 24 }}
        handleIndicatorStyle={{ backgroundColor: tokens.color.inkFaint, width: 36 }}
        onClose={reset}
      >
        <BottomSheetScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 32, paddingTop: 8 }}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 24,
            }}
          >
            <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 18, color: tokens.color.ink }}>
              new transaction
            </Text>
            <Pressable
              onPress={() => sheetRef.current?.close()}
              hitSlop={12}
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: tokens.color.bg,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <X size={16} color={tokens.color.ink} weight="bold" />
            </Pressable>
          </View>

          {/* Amount */}
          <View style={{ marginBottom: 24 }}>
            <Text
              style={{
                fontFamily: 'Quicksand_700Bold',
                fontSize: 10,
                color: tokens.color.inkSoft,
                letterSpacing: 1.5,
                marginBottom: 4,
              }}
            >
              AMOUNT
            </Text>
            <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 4 }}>
              <Text
                style={{
                  fontFamily: 'Quicksand_700Bold',
                  fontSize: 36,
                  color: amount ? tokens.color.ink : tokens.color.inkFaint,
                }}
              >
                ₹
              </Text>
              <TextInput
                value={amount}
                onChangeText={setAmount}
                placeholder="0"
                placeholderTextColor={tokens.color.inkFaint}
                inputMode="decimal"
                keyboardType="decimal-pad"
                autoFocus
                style={{
                  flex: 1,
                  fontFamily: 'Quicksand_700Bold',
                  fontSize: 36,
                  color: tokens.color.ink,
                  paddingVertical: 0,
                  fontVariant: ['tabular-nums'],
                }}
              />
            </View>
            {amount ? (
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
            ) : null}
          </View>

          {/* Merchant */}
          <Field label="MERCHANT">
            <TextInput
              value={merchant}
              onChangeText={setMerchant}
              placeholder="e.g. mahmood, swiggy, hp petrol"
              placeholderTextColor={tokens.color.inkFaint}
              style={{
                fontFamily: 'Quicksand_500Medium',
                fontSize: 15,
                color: tokens.color.ink,
                paddingVertical: 8,
              }}
            />
          </Field>

          {/* Merchant memory suggestion chip */}
          {suggestion && (suggestionCategory || suggestion.pattern.bucket) ? (
            <Pressable
              onPress={applySuggestion}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                backgroundColor: tokens.color.mintTint,
                borderRadius: 999,
                paddingHorizontal: 12,
                paddingVertical: 8,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: tokens.color.mint,
              }}
            >
              <Sparkle size={14} color={tokens.color.mintDeep} weight="fill" />
              <Text
                style={{
                  flex: 1,
                  fontFamily: 'Quicksand_500Medium',
                  fontSize: 12,
                  color: tokens.color.ink,
                }}
              >
                last time:{' '}
                <Text style={{ fontFamily: 'Quicksand_700Bold' }}>
                  {suggestionCategory?.name.toLowerCase() ?? '—'}
                </Text>
                {suggestion.pattern.bucket ? ` · ${suggestion.pattern.bucket}` : ''}
              </Text>
              <Text
                style={{
                  fontFamily: 'Quicksand_700Bold',
                  fontSize: 11,
                  color: tokens.color.mintDeep,
                  letterSpacing: 0.5,
                }}
              >
                USE
              </Text>
            </Pressable>
          ) : null}

          {/* Category */}
          <Field label="CATEGORY">
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: 6,
                gap: 12,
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
          </Field>

          {/* Bucket */}
          <View style={{ marginBottom: 20 }}>
            <Text
              style={{
                fontFamily: 'Quicksand_700Bold',
                fontSize: 10,
                color: tokens.color.inkSoft,
                letterSpacing: 1.5,
                marginBottom: 8,
              }}
            >
              BUCKET
            </Text>
            <BucketToggle value={bucket} onChange={setBucket} />
          </View>

          <Field label="DATE">
            <Text
              style={{
                fontFamily: 'Quicksand_600SemiBold',
                fontSize: 14,
                color: tokens.color.ink,
                paddingVertical: 8,
              }}
            >
              {dayHeader(new Date())}
            </Text>
          </Field>

          <Field label="NOTES (OPTIONAL)">
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="add a note"
              placeholderTextColor={tokens.color.inkFaint}
              multiline
              style={{
                fontFamily: 'Quicksand_500Medium',
                fontSize: 14,
                color: tokens.color.ink,
                paddingVertical: 8,
                minHeight: 40,
              }}
            />
          </Field>

          {error ? (
            <Text
              style={{
                fontFamily: 'Quicksand_500Medium',
                fontSize: 12,
                color: tokens.color.roseDeep,
                marginBottom: 12,
              }}
            >
              {error}
            </Text>
          ) : null}

          <Pressable
            onPress={() => void handleSave(false)}
            disabled={insertMut.isPending}
            style={({ pressed }) => ({
              backgroundColor: pressed ? tokens.color.orangeDeep : tokens.color.orange,
              borderRadius: 999,
              paddingVertical: 16,
              alignItems: 'center',
              opacity: insertMut.isPending ? 0.7 : 1,
            })}
          >
            {insertMut.isPending ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 15, color: 'white' }}>
                save
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => void handleSave(true)}
            disabled={insertMut.isPending}
            style={{ marginTop: 14, alignItems: 'center', paddingVertical: 4 }}
          >
            <Text
              style={{
                fontFamily: 'Quicksand_600SemiBold',
                fontSize: 13,
                color: tokens.color.inkMid,
              }}
            >
              save & add another
            </Text>
          </Pressable>
        </BottomSheetScrollView>
      </BottomSheet>

      <CategoryPickerModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={setCategory}
      />
    </>
  );
});

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View
      style={{
        marginBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: tokens.color.hairlineSoft,
        paddingBottom: 4,
      }}
    >
      <Text
        style={{
          fontFamily: 'Quicksand_700Bold',
          fontSize: 10,
          color: tokens.color.inkSoft,
          letterSpacing: 1.5,
          marginBottom: 4,
        }}
      >
        {label}
      </Text>
      {children}
    </View>
  );
}
