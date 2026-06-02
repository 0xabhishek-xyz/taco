import { useLocalSearchParams, useRouter } from 'expo-router';
import { ArrowLeft, Trash } from 'phosphor-react-native';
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

import {
  useAccounts,
  useArchiveAccount,
  useInsertAccount,
  useUpdateAccount,
} from '@features/accounts/hooks';
import { BANKS, type Bank, type Bucket } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';

import { BucketToggle } from '@components/ui/BucketToggle';

export default function AccountEditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const editing = !!id;

  const { data: accounts } = useAccounts();
  const insertMut = useInsertAccount();
  const updateMut = useUpdateAccount();
  const archiveMut = useArchiveAccount();

  const existing = accounts?.find((a) => a.id === id);

  const [bank, setBank] = useState<Bank>('HDFC');
  const [nickname, setNickname] = useState('');
  const [last4, setLast4] = useState('');
  const [defaultBucket, setDefaultBucket] = useState<Bucket | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!existing) return;
    setBank(existing.bank as Bank);
    setNickname(existing.nickname);
    setLast4(existing.last4 ?? '');
    setDefaultBucket(existing.defaultBucket as Bucket | null);
  }, [existing]);

  const handleSave = async () => {
    if (!nickname.trim()) {
      setError('give your account a nickname');
      return;
    }
    setError(null);
    setSaving(true);
    if (editing && existing) {
      await updateMut.mutateAsync({
        id: existing.id,
        patch: { bank, nickname: nickname.trim(), last4: last4 || null, defaultBucket },
      });
    } else {
      await insertMut.mutateAsync({
        bank,
        nickname: nickname.trim(),
        last4: last4 || null,
        defaultBucket,
      });
    }
    setSaving(false);
    router.back();
  };

  const handleArchive = () => {
    if (!existing) return;
    Alert.alert('archive this account?', 'transactions stay; the account is hidden from lists.', [
      { text: 'cancel', style: 'cancel' },
      {
        text: 'archive',
        style: 'destructive',
        onPress: async () => {
          await archiveMut.mutateAsync(existing.id);
          router.back();
        },
      },
    ]);
  };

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
          <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 15, color: tokens.color.ink }}>
            {editing ? 'edit account' : 'new account'}
          </Text>
          {editing ? (
            <Pressable
              onPress={handleArchive}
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
          ) : (
            <View style={{ width: 40 }} />
          )}
        </View>

        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, paddingTop: 12 }}
        >
          {/* Bank picker (segmented) */}
          <Section title="BANK">
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {BANKS.map((b) => {
                const active = bank === b;
                return (
                  <Pressable
                    key={b}
                    onPress={() => setBank(b)}
                    style={{
                      flex: 1,
                      paddingVertical: 12,
                      borderRadius: tokens.radius.lg,
                      backgroundColor: active ? tokens.color.orangeSoft : tokens.color.card,
                      borderWidth: active ? 2 : 1,
                      borderColor: active ? tokens.color.orange : tokens.color.hairline,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: 'Quicksand_700Bold',
                        fontSize: 13,
                        color: active ? tokens.color.orangeDeep : tokens.color.ink,
                      }}
                    >
                      {b}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Section>

          <Section title="NICKNAME">
            <TextInput
              value={nickname}
              onChangeText={setNickname}
              placeholder="e.g. hdfc personal credit"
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

          <Section title="LAST 4 DIGITS">
            <TextInput
              value={last4}
              onChangeText={(t) => setLast4(t.replace(/[^0-9]/g, '').slice(0, 4))}
              placeholder="0000"
              placeholderTextColor={tokens.color.inkFaint}
              inputMode="numeric"
              keyboardType="number-pad"
              maxLength={4}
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
                fontVariant: ['tabular-nums'],
              }}
            />
          </Section>

          <Section title="DEFAULT BUCKET (OPTIONAL)">
            <BucketToggle value={defaultBucket} onChange={setDefaultBucket} />
            <Text
              style={{
                marginTop: 6,
                fontFamily: 'Quicksand_500Medium',
                fontSize: 11,
                color: tokens.color.inkSoft,
              }}
            >
              when set, new transactions on this account start pre-tagged.
            </Text>
          </Section>

          {error ? (
            <Text
              style={{
                marginTop: 16,
                fontFamily: 'Quicksand_500Medium',
                fontSize: 12,
                color: tokens.color.roseDeep,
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
            backgroundColor: tokens.color.bg,
          }}
        >
          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={{
              backgroundColor: tokens.color.orange,
              borderRadius: 999,
              paddingVertical: 16,
              alignItems: 'center',
              opacity: saving ? 0.7 : 1,
            }}
          >
            {saving ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 15, color: 'white' }}>
                {editing ? 'save changes' : 'add account'}
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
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
        {title}
      </Text>
      {children}
    </View>
  );
}
