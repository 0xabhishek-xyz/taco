import { Link } from 'expo-router';
import { Eye, EyeSlash, UserPlus } from 'phosphor-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image as RNImage,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@lib/stores/auth';
import { tokens } from '@lib/theme/tokens';

/**
 * Sign-up screen — Phase 1 Design Brief §3.3.
 *
 *   • Small logo
 *   • "let's get started" hero
 *   • email + password + confirm password (with show/hide eye on each)
 *   • orange "Create account" pill CTA
 *   • link to sign-in
 *
 * Validation:
 *   • email looks-like-email
 *   • password ≥ 8 chars
 *   • confirm matches password
 */
export default function SignUpScreen() {
  const signUp = useAuth((s) => s.signUp);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.includes('@')) {
      setError('please enter a valid email');
      return;
    }
    if (password.length < 8) {
      setError('password must be at least 8 characters');
      return;
    }
    if (password !== confirm) {
      setError("passwords don't match");
      return;
    }
    setError(null);
    setInfo(null);
    setLoading(true);
    const result = await signUp(email.trim(), password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    // Supabase email-confirmation flow: user gets an email, then signs in.
    // For local dev, you can disable email confirmation in Supabase dashboard
    // → Authentication → Providers → Email → "Confirm email" toggle.
    setInfo("check your email to confirm your account, then sign in.");
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, paddingHorizontal: 24, paddingTop: 32 }}
          keyboardShouldPersistTaps="handled"
        >
          <RNImage
            source={require('@/assets/logo.png')}
            style={{ width: 60, height: 60, alignSelf: 'flex-start' }}
            resizeMode="contain"
          />

          <View className="mt-10">
            <Text className="font-sans-bold text-[28px] text-ink">let&apos;s get started</Text>
            <Text className="mt-1 font-sans-medium text-sm text-ink-mid">
              create your taco account
            </Text>
          </View>

          <View className="mt-8 gap-3">
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="email"
              placeholderTextColor={tokens.color.inkFaint}
              autoCapitalize="none"
              autoComplete="email"
              autoCorrect={false}
              inputMode="email"
              keyboardType="email-address"
              className="rounded-pill border border-hairline bg-card px-5 py-3.5 text-base text-ink"
              style={{ fontFamily: 'Quicksand_500Medium' }}
            />

            <View className="flex-row items-center rounded-pill border border-hairline bg-card pr-3">
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="password (min 8 chars)"
                placeholderTextColor={tokens.color.inkFaint}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                className="flex-1 px-5 py-3.5 text-base text-ink"
                style={{ fontFamily: 'Quicksand_500Medium' }}
              />
              <Pressable
                onPress={() => setShowPassword((v) => !v)}
                hitSlop={8}
                accessibilityLabel={showPassword ? 'hide password' : 'show password'}
              >
                {showPassword ? (
                  <EyeSlash size={20} color={tokens.color.inkSoft} weight="regular" />
                ) : (
                  <Eye size={20} color={tokens.color.inkSoft} weight="regular" />
                )}
              </Pressable>
            </View>

            <TextInput
              value={confirm}
              onChangeText={setConfirm}
              placeholder="confirm password"
              placeholderTextColor={tokens.color.inkFaint}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="new-password"
              className="rounded-pill border border-hairline bg-card px-5 py-3.5 text-base text-ink"
              style={{ fontFamily: 'Quicksand_500Medium' }}
            />

            {error ? (
              <Text className="px-2 font-sans-medium text-xs text-rose-deep">{error}</Text>
            ) : null}
            {info ? (
              <Text className="px-2 font-sans-medium text-xs text-business-deep">{info}</Text>
            ) : null}
          </View>

          <Pressable
            onPress={handleSubmit}
            disabled={loading}
            className="mt-8 flex-row items-center justify-center gap-2 rounded-pill bg-orange py-4 active:bg-orange-deep"
            style={{ opacity: loading ? 0.7 : 1 }}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <UserPlus size={18} color="white" weight="bold" />
                <Text className="text-base text-white" style={{ fontFamily: 'Quicksand_700Bold' }}>
                  create account
                </Text>
              </>
            )}
          </Pressable>

          <View className="mt-6 flex-row justify-center gap-1">
            <Text className="font-sans-medium text-sm text-ink-mid">already have an account?</Text>
            <Link href="/(auth)/sign-in" asChild>
              <Pressable>
                <Text className="text-sm text-orange" style={{ fontFamily: 'Quicksand_700Bold' }}>
                  sign in
                </Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
