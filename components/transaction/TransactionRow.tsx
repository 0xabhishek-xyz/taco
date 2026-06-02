import { Pressable, Text, View } from 'react-native';

import { useCategories } from '@features/categories/hooks';
import type { Transaction } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';
import { timeLabel } from '@lib/utils/dates';
import { formatINR } from '@lib/utils/inr';

import { IconTile } from '@components/ui/IconTile';

interface Props {
  txn: Transaction;
  onPress?: () => void;
  onLongPress?: () => void;
}

/**
 * Single row in the Day view list.
 *
 *   ┌────────────────────────────────────────┐
 *   │ [icon]  Merchant name           ₹X,XXX │
 *   │         category · 9:28 am           ● │  ← bucket dot
 *   └────────────────────────────────────────┘
 */
export function TransactionRow({ txn, onPress, onLongPress }: Props) {
  const { data: cats } = useCategories();
  const cat = cats?.find((c) => c.id === txn.categoryId);

  const isCredit = txn.direction === 'credit';
  const bucketColor =
    txn.bucket === 'personal'
      ? tokens.color.personal
      : txn.bucket === 'business'
        ? tokens.color.business
        : tokens.color.inkFaint;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => ({
        backgroundColor: tokens.color.card,
        borderRadius: tokens.radius.lg,
        padding: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: tokens.color.hairline,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconTile iconName={cat?.icon} colorToken={cat?.colorToken} size={40} />

        <View style={{ flex: 1 }}>
          <Text
            numberOfLines={1}
            style={{
              fontFamily: 'Quicksand_600SemiBold',
              fontSize: 14,
              color: tokens.color.ink,
            }}
          >
            {/* Merchant name will come from merchant memory; for now use notes/category fallback */}
            {txn.notes ?? cat?.name ?? 'transaction'}
          </Text>
          <Text
            style={{
              marginTop: 2,
              fontFamily: 'Quicksand_500Medium',
              fontSize: 12,
              color: tokens.color.inkSoft,
            }}
          >
            {cat?.name ?? 'uncategorised'} · {timeLabel(txn.occurredAt)}
          </Text>
        </View>

        <View style={{ alignItems: 'flex-end', gap: 4 }}>
          <Text
            style={{
              fontFamily: 'Quicksand_700Bold',
              fontSize: 16,
              color: isCredit ? tokens.color.business : tokens.color.ink,
              fontVariant: ['tabular-nums'],
            }}
          >
            {isCredit ? '+' : ''}
            {formatINR(txn.amount)}
          </Text>
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: bucketColor,
            }}
          />
        </View>
      </View>
    </Pressable>
  );
}
