import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

/**
 * Insights — month view + category breakdown + budgets.
 *
 * Day 2: stub. Phase 4 builds month view (Week 1), budgets (Week 2),
 * CSV export with FY range (Week 3). See Taco_v1_Feature_Spec.md §9.
 */
export default function InsightsScreen() {
  return (
    <SafeAreaView className="flex-1 bg-bg" edges={['top']}>
      <View className="flex-1 items-center justify-center px-6">
        <Text className="text-center font-sans-bold text-[22px] text-ink">insights</Text>
        <Text className="mt-2 text-center font-sans-medium text-sm text-ink-mid">
          month view + budgets — coming phase 4.
        </Text>
      </View>
    </SafeAreaView>
  );
}
