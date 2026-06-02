import { Stack } from 'expo-router';

import { tokens } from '@lib/theme/tokens';

/**
 * Layout for the (auth) route group — sign-in, sign-up.
 *
 * No header. Cream canvas. The Day 5 scope ships sign-in + sign-up;
 * password reset / email-OTP / Google Sign-In are explicitly out.
 */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: tokens.color.bg },
      }}
    />
  );
}
