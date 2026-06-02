import { CaretRight } from 'phosphor-react-native';
import { Pressable, Text, View } from 'react-native';

import { tokens } from '@lib/theme/tokens';

import { IconTile } from './IconTile';

interface Props {
  iconName?: string;
  colorToken?: string;
  customLeft?: React.ReactNode; // takes precedence over IconTile if provided
  title: string;
  subtitle?: string;
  rightLabel?: string;
  rightSlot?: React.ReactNode;
  showChevron?: boolean;
  onPress?: () => void;
  onLongPress?: () => void;
  destructive?: boolean;
}

/**
 * Reusable list row pattern (Phase 1 Design Brief §2.7).
 *
 *   [icon tile]  Title                    rightSlot or label   >
 *                subtitle
 */
export function ListRow({
  iconName,
  colorToken,
  customLeft,
  title,
  subtitle,
  rightLabel,
  rightSlot,
  showChevron = true,
  onPress,
  onLongPress,
  destructive = false,
}: Props) {
  const titleColor = destructive ? tokens.color.roseDeep : tokens.color.ink;

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      style={({ pressed }) => ({
        backgroundColor: tokens.color.card,
        borderRadius: tokens.radius.lg,
        padding: 14,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: tokens.color.hairline,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        opacity: pressed ? 0.85 : 1,
      })}
    >
      {customLeft ?? (iconName ? <IconTile iconName={iconName} colorToken={colorToken} size={36} /> : null)}

      <View style={{ flex: 1 }}>
        <Text
          style={{ fontFamily: 'Quicksand_600SemiBold', fontSize: 14, color: titleColor }}
          numberOfLines={1}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text
            style={{
              marginTop: 2,
              fontFamily: 'Quicksand_500Medium',
              fontSize: 12,
              color: tokens.color.inkSoft,
            }}
            numberOfLines={1}
          >
            {subtitle}
          </Text>
        ) : null}
      </View>

      {rightSlot ??
        (rightLabel ? (
          <Text
            style={{
              fontFamily: 'Quicksand_500Medium',
              fontSize: 12,
              color: tokens.color.inkSoft,
            }}
          >
            {rightLabel}
          </Text>
        ) : null)}

      {showChevron && onPress ? (
        <CaretRight size={16} color={tokens.color.inkSoft} weight="bold" />
      ) : null}
    </Pressable>
  );
}
