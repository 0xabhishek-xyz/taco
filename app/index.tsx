/**
 * Root entry. The actual routing decision (auth / lock / tabs) is made by
 * BootGate in `_layout.tsx`; this file just exists so Expo Router has a
 * default route at `/`. It will be replaced by router.replace() within
 * milliseconds of mount.
 */
import { View } from 'react-native';

import { tokens } from '@lib/theme/tokens';

export default function Index() {
  return <View style={{ flex: 1, backgroundColor: tokens.color.bg }} />;
}
