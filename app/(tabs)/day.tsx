import { useRouter } from 'expo-router';
import { Bell, Plus, User } from 'phosphor-react-native';
import { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  useDayTotals,
  useDayTransactions,
} from '@features/transactions/hooks';
import type { Bucket } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';
import { dateStrip, dayHeader, isSameDay, stripLabel, today } from '@lib/utils/dates';
import { formatINR } from '@lib/utils/inr';

import {
  ManualEntrySheet,
  type ManualEntrySheetRef,
} from '@components/transaction/ManualEntrySheet';
import { TransactionRow } from '@components/transaction/TransactionRow';

/**
 * Day view — main screen. Phase 1 Design Brief §3.5.
 */
export default function DayScreen() {
  const router = useRouter();
  const sheetRef = useRef<ManualEntrySheetRef>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(today());
  const [filter, setFilter] = useState<Bucket | 'all'>('all');

  const { data: txns, isLoading } = useDayTransactions(selectedDate);
  const { data: totals } = useDayTotals(selectedDate);

  const dates = useMemo(() => dateStrip(today()), []);
  const filtered = (txns ?? []).filter((t) => filter === 'all' || t.bucket === filter);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top']}>
      {/* Greeting bar */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingVertical: 10,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: tokens.color.mintTint,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <User size={18} color={tokens.color.mintDeep} weight="fill" />
          </View>
          <View>
            <Text
              style={{
                fontFamily: 'Quicksand_500Medium',
                fontSize: 11,
                color: tokens.color.inkSoft,
              }}
            >
              good day,
            </Text>
            <Text
              style={{ fontFamily: 'Quicksand_700Bold', fontSize: 15, color: tokens.color.ink }}
            >
              abhishek
            </Text>
          </View>
        </View>
        <Pressable
          style={{
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: tokens.color.card,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1,
            borderColor: tokens.color.hairline,
          }}
          hitSlop={8}
        >
          <Bell size={18} color={tokens.color.ink} weight="regular" />
        </Pressable>
      </View>

      {/* Hero summary card */}
      <View style={{ paddingHorizontal: 20, paddingTop: 8 }}>
        <View
          style={{
            backgroundColor: tokens.color.card,
            borderRadius: tokens.radius.xl,
            padding: 22,
            borderWidth: 1,
            borderColor: tokens.color.hairline,
          }}
        >
          <Text
            style={{
              fontFamily: 'Quicksand_700Bold',
              fontSize: 10,
              color: tokens.color.inkSoft,
              letterSpacing: 1.5,
            }}
          >
            {dayHeader(selectedDate).toUpperCase()}
          </Text>
          <Text
            style={{
              fontFamily: 'Quicksand_700Bold',
              fontSize: 36,
              color: tokens.color.ink,
              marginTop: 4,
              fontVariant: ['tabular-nums'],
              letterSpacing: -0.5,
            }}
          >
            {formatINR(totals?.total ?? 0)}
          </Text>
          <View style={{ flexDirection: 'row', gap: 16, marginTop: 14 }}>
            <Stat
              dotColor={tokens.color.personal}
              label="personal"
              value={formatINR(totals?.personal ?? 0)}
            />
            <Stat
              dotColor={tokens.color.business}
              label="business"
              value={formatINR(totals?.business ?? 0)}
            />
            <Stat
              dotColor={tokens.color.inkFaint}
              label="txns"
              value={`${totals?.count ?? 0}`}
            />
          </View>
        </View>
      </View>

      {/* Date strip */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 16, paddingTop: 16, paddingBottom: 8, gap: 8 }}
      >
        {dates.map((d) => {
          const selected = isSameDay(d, selectedDate);
          const { dow, day } = stripLabel(d);
          return (
            <Pressable
              key={d.toISOString()}
              onPress={() => setSelectedDate(d)}
              style={{
                width: 52,
                paddingVertical: 10,
                borderRadius: tokens.radius.lg,
                backgroundColor: selected ? tokens.color.orange : tokens.color.bgSoft,
                alignItems: 'center',
                borderWidth: 1,
                borderColor: selected ? tokens.color.orange : tokens.color.hairline,
              }}
            >
              <Text
                style={{
                  fontFamily: 'Quicksand_700Bold',
                  fontSize: 9,
                  letterSpacing: 1,
                  color: selected ? 'white' : tokens.color.inkSoft,
                }}
              >
                {dow.toUpperCase()}
              </Text>
              <Text
                style={{
                  fontFamily: 'Quicksand_700Bold',
                  fontSize: 18,
                  color: selected ? 'white' : tokens.color.ink,
                  marginTop: 2,
                  fontVariant: ['tabular-nums'],
                }}
              >
                {day}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Filter chips */}
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingVertical: 8 }}>
        {(['all', 'personal', 'business'] as const).map((f) => {
          const active = filter === f;
          return (
            <Pressable
              key={f}
              onPress={() => setFilter(f)}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 999,
                backgroundColor: active ? tokens.color.orangeSoft : tokens.color.card,
                borderWidth: 1,
                borderColor: active ? tokens.color.orange : tokens.color.hairline,
              }}
            >
              <Text
                style={{
                  fontFamily: 'Quicksand_600SemiBold',
                  fontSize: 12,
                  color: active ? tokens.color.orangeDeep : tokens.color.ink,
                }}
              >
                {f}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Transaction list */}
      <FlatList
        data={filtered}
        keyExtractor={(t) => t.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, paddingTop: 4 }}
        renderItem={({ item }) => (
          <TransactionRow
            txn={item}
            onPress={() => router.push(`/transaction/${item.id}`)}
          />
        )}
        ListEmptyComponent={
          <View style={{ alignItems: 'center', paddingTop: 40 }}>
            {isLoading ? (
              <ActivityIndicator color={tokens.color.inkSoft} />
            ) : (
              <>
                <Text
                  style={{
                    fontFamily: 'Quicksand_600SemiBold',
                    fontSize: 14,
                    color: tokens.color.inkSoft,
                  }}
                >
                  nothing logged
                </Text>
                <Text
                  style={{
                    marginTop: 4,
                    fontFamily: 'Quicksand_500Medium',
                    fontSize: 12,
                    color: tokens.color.inkFaint,
                  }}
                >
                  tap + to add a transaction
                </Text>
              </>
            )}
          </View>
        }
      />

      {/* FAB */}
      <Pressable
        onPress={() => sheetRef.current?.open()}
        style={({ pressed }) => ({
          position: 'absolute',
          right: 20,
          bottom: 20,
          width: 56,
          height: 56,
          borderRadius: 28,
          backgroundColor: pressed ? tokens.color.orangeDeep : tokens.color.orange,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#3C2814',
          shadowOpacity: 0.2,
          shadowOffset: { width: 0, height: 4 },
          shadowRadius: 12,
          elevation: 6,
        })}
        accessibilityLabel="add transaction"
      >
        <Plus size={26} color="white" weight="bold" />
      </Pressable>

      <ManualEntrySheet ref={sheetRef} />
    </SafeAreaView>
  );
}

function Stat({ dotColor, label, value }: { dotColor: string; label: string; value: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: dotColor }} />
      <View>
        <Text style={{ fontFamily: 'Quicksand_500Medium', fontSize: 10, color: tokens.color.inkSoft }}>
          {label}
        </Text>
        <Text
          style={{
            fontFamily: 'Quicksand_700Bold',
            fontSize: 12,
            color: tokens.color.ink,
            fontVariant: ['tabular-nums'],
          }}
        >
          {value}
        </Text>
      </View>
    </View>
  );
}
