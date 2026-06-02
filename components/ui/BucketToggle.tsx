import * as Haptics from 'expo-haptics';
import { Briefcase, User } from 'phosphor-react-native';
import { Pressable, Text, View } from 'react-native';

import type { Bucket } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';

interface Props {
  value: Bucket | null;
  onChange: (next: Bucket) => void;
}

/**
 * T3 — locked design pick.
 *
 * Two side-by-side white cards, colored halo + label. Selected card has
 * 2px orange border. Personal halo = dusty blue, Business halo = sage.
 */
export function BucketToggle({ value, onChange }: Props) {
  return (
    <View style={{ flexDirection: 'row', gap: 12 }}>
      <Choice
        label="personal"
        selected={value === 'personal'}
        haloBg={tokens.color.personal}
        Icon={User}
        onPress={() => {
          void Haptics.selectionAsync();
          onChange('personal');
        }}
      />
      <Choice
        label="business"
        selected={value === 'business'}
        haloBg={tokens.color.business}
        Icon={Briefcase}
        onPress={() => {
          void Haptics.selectionAsync();
          onChange('business');
        }}
      />
    </View>
  );
}

function Choice({
  label,
  selected,
  haloBg,
  Icon,
  onPress,
}: {
  label: string;
  selected: boolean;
  haloBg: string;
  Icon: React.ComponentType<{ size: number; color: string; weight?: 'fill' | 'regular' }>;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        backgroundColor: tokens.color.card,
        borderRadius: tokens.radius.lg,
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? tokens.color.orange : tokens.color.hairline,
        paddingVertical: 16,
        alignItems: 'center',
        gap: 8,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          backgroundColor: selected ? haloBg : tokens.color.hairlineSoft,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: selected ? 1 : 0.5,
        }}
      >
        <Icon size={20} color="white" weight="fill" />
      </View>
      <Text
        style={{
          fontFamily: 'Quicksand_600SemiBold',
          fontSize: 13,
          color: selected ? tokens.color.ink : tokens.color.inkSoft,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
