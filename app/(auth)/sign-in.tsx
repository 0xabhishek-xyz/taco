import { Link } from 'expo-router';
import { Eye, EyeSlash, SignIn as SignInIcon } from 'phosphor-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Image as RNImage,
  Pressable,
  Text,
  TextInput,
  View,
} from 'react-native';
import { KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuth } from '@lib/stores/auth';
import { tokens } from '@lib/theme/tokens';

/**
 * Sign-in screen — Phase 1 Design Brief §3.2.
 *
 *   • Small Taco logo at top
 *   • "welcome back" hero
 *   • email + password fields (pill-rounded, white bg, orange focus ring)
 *   • orange "Sign in" pill CTA, full-width
 *   • link to sign-up at bottom
 */
export default function SignInScreen() {
  const signIn = useAuth((s) => s.signIn);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!email.trim() || !password) {
      setError('email and password are required');
      return;
    }
    setError(null);
    setLoading(true);
    const result = await signIn(email.trim(), password);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    }
    // On success the auth state listener flips session and the root layout
    // navigates to (tabs)/day automatically.
  };

  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <View className="flex-1 px-6 pt-8">
          {/* Logo */}
          <RNImage
            source={require('@/assets/logo.png')}
            style={{ width: 60, height: 60, alignSelf: 'flex-start' }}
            resizeMode="contain"
          />

          {/* Hero */}
          <View className="mt-10">
            <Text className="font-sans-bold text-[28px] text-ink">welcome back</Text>
            <Text className="mt-1 font-sans-medium text-sm text-ink-mid">
              sign in to your account
            </Text>
          </View>

          {/* Form */}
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
              className="rounded-pill border border-hairline bg-card px-5 py-3.5 font-sans-medium text-base text-ink"
              style={{ fontFamily: 'Quicksand_500Medium' }}
            />

            <View className="flex-row items-center rounded-pill border border-hairline bg-card pr-3">
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="password"
                placeholderTextColor={tokens.color.inkFaint}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="current-password"
                className="flex-1 px-5 py-3.5 font-sans-medium text-base text-ink"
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

            {error ? (
              <Text className="px-2 font-sans-medium text-xs text-rose-deep">{error}</Text>
            ) : null}
          </View>

          {/* CTA */}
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
                <SignInIcon size={18} color="white" weight="bold" />
                <Text
                  className="font-sans-bold text-base text-white"
                  style={{ fontFamily: 'Quicksand_700Bold' }}
                >
                  sign in
                </Text>
              </>
            )}
          </Pressable>

          {/* Switch to sign-up */}
          <View className="mt-6 flex-row justify-center gap-1">
            <Text className="font-sans-medium text-sm text-ink-mid">
              don&apos;t have an account?
            </Text>
            <Link href="/(auth)/sign-up" asChild>
              <Pressable>
                <Text
                  className="font-sans-bold text-sm text-orange"
                  style={{ fontFamily: 'Quicksand_700Bold' }}
                >
                  sign up
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

