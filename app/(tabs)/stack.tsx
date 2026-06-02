import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import { Check, Receipt } from 'phosphor-react-native';
import { useMemo } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useCategories } from '@features/categories/hooks';
import {
  useConfirmPending,
  useDismissPending,
  usePendingTransactions,
} from '@features/transactions/hooks';
import { db } from '@lib/db';
import { merchants } from '@lib/db/schema';
import type { Transaction, TrustTier } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';

import { CardStack } from '@components/pending/CardStack';
import { PendingCard } from '@components/pending/PendingCard';
import { useQuery } from '@tanstack/react-query';
import { inArray } from 'drizzle-orm';

/**
 * Pending Cards Stack tab — the killer interaction.
 *
 * Auto-launch logic lives in app/_layout.tsx (≥3 pending → router.replace here).
 * This screen just renders the deck + handles swipe gestures.
 */
export default function PendingStackScreen() {
  const router = useRouter();
  const { data: pending, isLoading } = usePendingTransactions();
  const { data: cats } = useCategories();
  const confirmMut = useConfirmPending();
  const dismissMut = useDismissPending();

  // Bulk-load merchant names for visible cards.
  const merchantIds = useMemo(
    () => Array.from(new Set((pending ?? []).map((p) => p.merchantId).filter(Boolean))) as string[],
    [pending],
  );
  const { data: merchantRows } = useQuery({
    queryKey: ['pending-merchants', merchantIds.join(',')],
    queryFn: async () => {
      if (merchantIds.length === 0) return [];
      return db.select().from(merchants).where(inArray(merchants.id, merchantIds));
    },
    enabled: merchantIds.length > 0,
  });
  const merchantById = new Map((merchantRows ?? []).map((m) => [m.id, m.canonicalName] as const));

  const handleConfirm = (txn: Transaction) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    confirmMut.mutate({ id: txn.id, patch: {} });
  };

  const handleDismiss = (txn: Transaction) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    dismissMut.mutate(txn.id);
  };

  const handleTap = (txn: Transaction) => {
    router.push(`/transaction/${txn.id}`);
  };

  if (isLoading) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top']}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={tokens.color.inkSoft} />
        </View>
      </SafeAreaView>
    );
  }

  const list = pending ?? [];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top']}>
      {/* Header */}
      <View style={{ paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4 }}>
        <Text
          style={{
            fontFamily: 'Quicksand_700Bold',
            fontSize: 10,
            color: tokens.color.inkSoft,
            letterSpacing: 1.5,
          }}
        >
          PENDING
        </Text>
        <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 22, color: tokens.color.ink }}>
          {list.length === 0
            ? 'all caught up'
            : list.length === 1
              ? '1 transaction'
              : `${list.length} transactions`}
        </Text>
        {list.length > 0 ? (
          <Text
            style={{
              marginTop: 4,
              fontFamily: 'Quicksand_500Medium',
              fontSize: 12,
              color: tokens.color.inkSoft,
            }}
          >
            swipe right to confirm · left to dismiss · tap to edit
          </Text>
        ) : null}
      </View>

      {list.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
          <View
            style={{
              width: 80,
              height: 80,
              borderRadius: 40,
              backgroundColor: tokens.color.mintTint,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 12,
            }}
          >
            <Check size={40} color={tokens.color.mintDeep} weight="bold" />
          </View>
          <Text
            style={{ fontFamily: 'Quicksand_700Bold', fontSize: 18, color: tokens.color.ink }}
          >
            you&apos;re clear
          </Text>
          <Text
            style={{
              marginTop: 4,
              fontFamily: 'Quicksand_500Medium',
              fontSize: 13,
              color: tokens.color.inkSoft,
              textAlign: 'center',
              maxWidth: 280,
            }}
          >
            when new transactions come in, they&apos;ll land here for one swipe.
          </Text>
          <View style={{ marginTop: 24, opacity: 0.5 }}>
            <Receipt size={24} color={tokens.color.inkSoft} weight="regular" />
          </View>
        </View>
      ) : (
        <CardStack
          cards={list}
          renderCard={(txn) => (
            <PendingCard
              txn={txn}
              merchantName={merchantById.get(txn.merchantId ?? '') ?? null}
              tier={(txn as Transaction & { trustTier?: TrustTier }).trustTier ?? 'apprentice'}
              onConfirm={() => handleConfirm(txn)}
              onDismiss={() => handleDismiss(txn)}
              onTap={() => handleTap(txn)}
            />
          )}
          onSwipeRight={handleConfirm}
          onSwipeLeft={handleDismiss}
        />
      )}

      {/* Hint about categories list — used to silence unused import */}
      {cats ? null : null}
    </SafeAreaView>
  );
}
