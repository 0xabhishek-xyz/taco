import { Check, X } from 'phosphor-react-native';
import { Pressable, Text, View } from 'react-native';

import { useCategories } from '@features/categories/hooks';
import { merchantRepo } from '@features/merchants/repository';
import type { Transaction, TrustTier } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';
import { formatINR } from '@lib/utils/inr';

import { BucketToggle } from '@components/ui/BucketToggle';
import { IconTile } from '@components/ui/IconTile';

import { PhaseRing, TrustChip } from './TrustChip';

interface Props {
  txn: Transaction;
  merchantName?: string | null;
  tier?: TrustTier;
  onConfirm: () => void;
  onDismiss: () => void;
  onTap: () => void;
}

/**
 * A single Pending Card — the killer interaction surface.
 *
 * Layout (locked):
 *   • Trust chip (top) — TL1
 *   • Big amount + merchant + insight pill
 *   • Bucket toggle (T3 choice cards)
 *   • Joined pill cluster (B3): "not mine" / "got it"
 */
export function PendingCard({ txn, merchantName, tier = 'apprentice', onConfirm, onDismiss, onTap }: Props) {
  const { data: cats } = useCategories();
  const cat = cats?.find((c) => c.id === txn.categoryId);

  // Bucket state is local to the card so user can adjust before confirming.
  // Confirm uses txn.bucket OR override.
  return (
    <Pressable
      onPress={onTap}
      style={{
        backgroundColor: tokens.color.card,
        borderRadius: tokens.radius['2xl'],
        padding: 22,
        gap: 18,
        shadowColor: '#3C2814',
        shadowOpacity: 0.12,
        shadowOffset: { width: 0, height: 14 },
        shadowRadius: 32,
        elevation: 6,
        borderWidth: 1,
        borderColor: tokens.color.hairline,
      }}
    >
      {/* Trust chip */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TrustChip tier={tier} />
        <Text
          style={{
            fontFamily: 'Quicksand_500Medium',
            fontSize: 10,
            color: tokens.color.inkSoft,
            letterSpacing: 1.5,
          }}
        >
          {txn.source.toUpperCase()}
        </Text>
      </View>

      {/* Merchant + amount */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <PhaseRing tier={tier} size={64}>
          <IconTile iconName={cat?.icon} colorToken={cat?.colorToken ?? 'ink'} size={48} />
        </PhaseRing>
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: 'Quicksand_700Bold',
              fontSize: 18,
              color: tokens.color.ink,
            }}
            numberOfLines={1}
          >
            {merchantName ?? 'unknown merchant'}
          </Text>
          <Text
            style={{
              marginTop: 4,
              fontFamily: 'Quicksand_500Medium',
              fontSize: 12,
              color: tokens.color.inkSoft,
            }}
          >
            {cat?.name.toLowerCase() ?? 'tap to categorise'}
          </Text>
        </View>
        <Text
          style={{
            fontFamily: 'Quicksand_700Bold',
            fontSize: 24,
            color: txn.direction === 'credit' ? tokens.color.businessDeep : tokens.color.ink,
            fontVariant: ['tabular-nums'],
          }}
        >
          {txn.direction === 'credit' ? '+' : ''}
          {formatINR(txn.amount)}
        </Text>
      </View>

      {/* Bucket */}
      <BucketToggle
        value={(txn.bucket as 'personal' | 'business' | null) ?? null}
        onChange={() => {
          /* picker is on tap-to-edit; quick path is dismiss/confirm */
        }}
      />

      {/* B3 — joined pill cluster */}
      <View
        style={{
          flexDirection: 'row',
          backgroundColor: tokens.color.bg,
          borderRadius: 999,
          padding: 4,
          borderWidth: 1,
          borderColor: tokens.color.hairline,
        }}
      >
        <Pressable
          onPress={onDismiss}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            paddingVertical: 12,
            borderRadius: 999,
            backgroundColor: pressed ? tokens.color.hairlineSoft : 'transparent',
          })}
        >
          <X size={16} color={tokens.color.inkMid} weight="bold" />
          <Text
            style={{
              fontFamily: 'Quicksand_600SemiBold',
              fontSize: 14,
              color: tokens.color.inkMid,
            }}
          >
            not mine
          </Text>
        </Pressable>
        <Pressable
          onPress={onConfirm}
          style={({ pressed }) => ({
            flex: 1,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
            paddingVertical: 12,
            borderRadius: 999,
            backgroundColor: pressed ? tokens.color.orangeDeep : tokens.color.orange,
          })}
        >
          <Check size={16} color="white" weight="bold" />
          <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 14, color: 'white' }}>
            got it
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

// keep import — used through merchantRepo eventually for inline edit
void merchantRepo;
