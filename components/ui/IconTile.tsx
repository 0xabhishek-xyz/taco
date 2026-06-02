import { View } from 'react-native';

import { categoryColor } from '@lib/theme/categoryColors';
import { resolveIcon } from '@lib/theme/categoryIcons';
import { tokens } from '@lib/theme/tokens';

interface Props {
  iconName: string | null | undefined;
  colorToken: string | null | undefined;
  size?: 36 | 40 | 48 | 60;
}

/**
 * The signature tinted-icon-tile pattern — rounded colored square with
 * a Phosphor fill-weight icon centered. Used across category lists,
 * day-view transaction rows, and the manual entry sheet.
 */
export function IconTile({ iconName, colorToken, size = 40 }: Props) {
  const { bg, fg } = categoryColor(colorToken ?? 'ink');
  const Icon = resolveIcon(iconName);
  const iconSize = Math.round(size * 0.55);

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: tokens.radius.md,
        backgroundColor: bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Icon size={iconSize} color={fg} weight="fill" />
    </View>
  );
}
