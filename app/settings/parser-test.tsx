import { useRouter } from 'expo-router';
import { ArrowLeft, PaperPlaneRight, TestTube } from 'phosphor-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { parseSms } from '@features/parser';
import { ingestSms } from '@features/sms-pipeline/ingest';
import { tokens } from '@lib/theme/tokens';
import { formatINR } from '@lib/utils/inr';
import { log } from '@lib/utils/log';

const SAMPLES = [
  {
    label: 'HDFC card debit',
    body: 'Spent Rs.670 on HDFC Bank Card xx4521 at HP PETROL PUMP on 24-05-26. Avl Lmt: Rs.45000.',
  },
  {
    label: 'HDFC UPI',
    body: 'Sent Rs.500 from HDFC Bank A/c **5678 to mahmood@upi on 24-05-26.',
  },
  {
    label: 'HDFC refund',
    body: 'Rs.670 has been reversed/credited back to HDFC Bank Card xx4521 by HP PETROL PUMP.',
  },
  {
    label: 'SBI card debit',
    body: 'Dear Customer, Rs.250.00 debited from your SBI A/c xx1234 at MAHMOOD TEA STALL on 24-05-26 -SBI',
  },
  {
    label: 'SBI ATM',
    body: 'Rs.5000 withdrawn from SBI A/c xx1234 at ATM on 24-05-26 -SBI',
  },
];

export default function ParserTestScreen() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [parseResult, setParseResult] = useState<string | null>(null);
  const [ingestResult, setIngestResult] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const tryParse = () => {
    const r = parseSms(text);
    if (!r.ok || !r.parsed) {
      setParseResult(`❌ ${r.reason}`);
      return;
    }
    const p = r.parsed;
    setParseResult(
      `✓ ${p.bank} · ${p.smsType}\n` +
        `${p.direction === 'credit' ? '+' : '-'}${formatINR(p.amount)}\n` +
        `merchant: ${p.merchantHint ?? '(none)'}\n` +
        `account: ${p.accountHint ?? '(none)'}\n` +
        `time: ${new Date(p.occurredAt).toLocaleString()}`,
    );
  };

  const fireToPipeline = async () => {
    setBusy(true);
    setIngestResult(null);
    try {
      const r = await ingestSms(text);
      if (!r.ok) {
        setIngestResult(`❌ ${r.reason}`);
      } else {
        const extra = [
          r.refundOf ? `refund-matched to ${r.refundOf.slice(0, 8)}` : null,
          r.twinOf ? `twin-detected of ${r.twinOf.slice(0, 8)}` : null,
        ].filter(Boolean);
        setIngestResult(
          `✓ ingested → status: ${r.status}\n` +
            `id: ${r.transactionId?.slice(0, 8)}\n` +
            (extra.length ? extra.join('\n') : 'check Stack tab if pending'),
        );
      }
    } catch (err) {
      log.error('parser-test: ingest failed', err);
      setIngestResult('❌ ingest threw — check Metro logs');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: tokens.color.bg }} edges={['top']}>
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
            parser test
          </Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        >
          <View
            style={{
              flexDirection: 'row',
              gap: 8,
              alignItems: 'center',
              backgroundColor: tokens.color.orangeSoft,
              borderRadius: tokens.radius.md,
              padding: 12,
              marginBottom: 16,
              borderWidth: 1,
              borderColor: tokens.color.orange,
            }}
          >
            <TestTube size={16} color={tokens.color.orangeDeep} weight="fill" />
            <Text
              style={{
                flex: 1,
                fontFamily: 'Quicksand_500Medium',
                fontSize: 11,
                color: tokens.color.ink,
                lineHeight: 16,
              }}
            >
              paste a real bank SMS or tap a sample below. parse to inspect, or
              send-to-pipeline to land it as a pending transaction.
            </Text>
          </View>

          <Text
            style={{
              fontFamily: 'Quicksand_700Bold',
              fontSize: 10,
              color: tokens.color.inkSoft,
              letterSpacing: 1.5,
              marginBottom: 6,
            }}
          >
            SMS BODY
          </Text>
          <TextInput
            value={text}
            onChangeText={setText}
            multiline
            placeholder="paste raw SMS here"
            placeholderTextColor={tokens.color.inkFaint}
            style={{
              backgroundColor: tokens.color.card,
              borderRadius: tokens.radius.lg,
              borderWidth: 1,
              borderColor: tokens.color.hairline,
              padding: 14,
              minHeight: 120,
              fontFamily: 'Quicksand_500Medium',
              fontSize: 12,
              color: tokens.color.ink,
              textAlignVertical: 'top',
            }}
          />

          <Text
            style={{
              marginTop: 16,
              fontFamily: 'Quicksand_700Bold',
              fontSize: 10,
              color: tokens.color.inkSoft,
              letterSpacing: 1.5,
              marginBottom: 6,
            }}
          >
            SAMPLES
          </Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
            {SAMPLES.map((s) => (
              <Pressable
                key={s.label}
                onPress={() => setText(s.body)}
                style={{
                  paddingHorizontal: 10,
                  paddingVertical: 6,
                  borderRadius: 999,
                  backgroundColor: tokens.color.card,
                  borderWidth: 1,
                  borderColor: tokens.color.hairline,
                }}
              >
                <Text
                  style={{
                    fontFamily: 'Quicksand_600SemiBold',
                    fontSize: 11,
                    color: tokens.color.ink,
                  }}
                >
                  {s.label}
                </Text>
              </Pressable>
            ))}
          </View>

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
            <Pressable
              onPress={tryParse}
              style={{
                flex: 1,
                paddingVertical: 14,
                borderRadius: 999,
                backgroundColor: tokens.color.card,
                borderWidth: 1,
                borderColor: tokens.color.hairline,
                alignItems: 'center',
              }}
            >
              <Text
                style={{ fontFamily: 'Quicksand_700Bold', fontSize: 13, color: tokens.color.ink }}
              >
                parse only
              </Text>
            </Pressable>
            <Pressable
              onPress={fireToPipeline}
              disabled={busy}
              style={{
                flex: 1,
                paddingVertical: 14,
                borderRadius: 999,
                backgroundColor: tokens.color.orange,
                alignItems: 'center',
                flexDirection: 'row',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              {busy ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <PaperPlaneRight size={14} color="white" weight="bold" />
                  <Text style={{ fontFamily: 'Quicksand_700Bold', fontSize: 13, color: 'white' }}>
                    send to pipeline
                  </Text>
                </>
              )}
            </Pressable>
          </View>

          {parseResult ? (
            <ResultBlock label="PARSE RESULT" body={parseResult} />
          ) : null}
          {ingestResult ? (
            <ResultBlock label="INGEST RESULT" body={ingestResult} />
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function ResultBlock({ label, body }: { label: string; body: string }) {
  return (
    <View
      style={{
        marginTop: 16,
        padding: 14,
        borderRadius: tokens.radius.lg,
        backgroundColor: tokens.color.card,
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
          marginBottom: 6,
        }}
      >
        {label}
      </Text>
      <Text
        style={{
          fontFamily: 'Quicksand_500Medium',
          fontSize: 12,
          color: tokens.color.ink,
          lineHeight: 18,
        }}
      >
        {body}
      </Text>
    </View>
  );
}
