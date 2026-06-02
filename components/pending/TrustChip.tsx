import { Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import type { TrustTier } from '@lib/db/schema';
import { tokens } from '@lib/theme/tokens';

interface Props {
  tier: TrustTier;
  size?: number;
}

const LABEL: Record<TrustTier, string> = {
  apprentice: 'apprentice · first time',
  journeyman: 'journeyman · learning',
  trusted: 'trusted · silent auto-log',
  master: 'master',
};

const ringFill: Record<TrustTier, { progress: number; color: string }> = {
  apprentice: { progress: 0.25, color: tokens.color.inkFaint },
  journeyman: { progress: 0.5, color: tokens.color.personal },
  trusted: { progress: 0.75, color: tokens.color.mintDeep },
  master: { progress: 1, color: tokens.color.orange },
};

/**
 * TL1 — locked design pick. Chip + phase ring.
 *   • Small pill chip with tier label
 *   • Circular ring around the merchant icon, fills clockwise with tier
 */
export function TrustChip({ tier }: Props) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        backgroundColor: tokens.color.bgSoft,
        borderRadius: 999,
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderWidth: 1,
        borderColor: tokens.color.hairline,
      }}
    >
      <View
        style={{
          width: 8,
          height: 8,
          borderRadius: 4,
          backgroundColor: ringFill[tier].color,
        }}
      />
      <Text
        style={{
          fontFamily: 'Quicksand_600SemiBold',
          fontSize: 10,
          color: tokens.color.inkMid,
          letterSpacing: 0.5,
        }}
      >
        {LABEL[tier]}
      </Text>
    </View>
  );
}

/**
 * Phase ring around an icon. Use as a wrapper.
 *
 * <PhaseRing tier="journeyman" size={56}>
 *   <IconTile ... />
 * </PhaseRing>
 */
export function PhaseRing({
  tier,
  size = 56,
  children,
}: {
  tier: TrustTier;
  size?: number;
  children: React.ReactNode;
}) {
  const stroke = 3;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const { progress, color } = ringFill[tier];
  const offset = circumference * (1 - progress);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg
        width={size}
        height={size}
        style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={tokens.color.hairline}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${circumference}`}
          strokeDashoffset={offset}
          fill="none"
        />
      </Svg>
      {children}
    </View>
  );
}
