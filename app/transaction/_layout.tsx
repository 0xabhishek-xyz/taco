import { Stack } from 'expo-router';

import { tokens } from '@lib/theme/tokens';

export default function TransactionLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: tokens.color.bg },
      }}
    />
  );
}
