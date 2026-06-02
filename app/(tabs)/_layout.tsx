import { Tabs } from 'expo-router';
import {
  ChartBar,
  House,
  List as ListIcon,
  Stack as StackIcon,
} from 'phosphor-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { usePendingCount } from '@features/transactions/hooks';
import { tokens } from '@lib/theme/tokens';

/**
 * Bottom tab navigator — Day · Stack · Insights · More.
 *
 * Stack tab carries a badge with the live pending-count.
 */
export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const { data: pendingCount } = usePendingCount();

  const TAB_BASE = 56;
  const TAB_PADDING_BOTTOM = 6;

  const stackBadge =
    pendingCount && pendingCount > 0 ? (pendingCount > 9 ? '9+' : `${pendingCount}`) : undefined;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: tokens.color.orange,
        tabBarInactiveTintColor: tokens.color.inkSoft,
        tabBarStyle: {
          backgroundColor: tokens.color.card,
          borderTopColor: tokens.color.hairline,
          borderTopWidth: 1,
          height: TAB_BASE + insets.bottom,
          paddingTop: 6,
          paddingBottom: TAB_PADDING_BOTTOM + insets.bottom,
        },
        tabBarLabelStyle: {
          fontFamily: 'Quicksand_600SemiBold',
          fontSize: 11,
          letterSpacing: 0.3,
        },
        tabBarItemStyle: { paddingTop: 2 },
        tabBarBadgeStyle: {
          backgroundColor: tokens.color.orange,
          color: 'white',
          fontFamily: 'Quicksand_700Bold',
          fontSize: 10,
          minWidth: 18,
          height: 18,
          lineHeight: 16,
          paddingHorizontal: 4,
        },
      }}
    >
      <Tabs.Screen
        name="day"
        options={{
          title: 'day',
          tabBarIcon: ({ color, focused }) => (
            <House size={22} color={color} weight={focused ? 'fill' : 'regular'} />
          ),
        }}
      />
      <Tabs.Screen
        name="stack"
        options={{
          title: 'stack',
          tabBarBadge: stackBadge,
          tabBarIcon: ({ color, focused }) => (
            <StackIcon size={22} color={color} weight={focused ? 'fill' : 'regular'} />
          ),
        }}
      />
      <Tabs.Screen
        name="insights"
        options={{
          title: 'insights',
          tabBarIcon: ({ color, focused }) => (
            <ChartBar size={22} color={color} weight={focused ? 'fill' : 'regular'} />
          ),
        }}
      />
      <Tabs.Screen
        name="more"
        options={{
          title: 'more',
          tabBarIcon: ({ color, focused }) => (
            <ListIcon size={22} color={color} weight={focused ? 'fill' : 'regular'} />
          ),
        }}
      />
    </Tabs>
  );
}
