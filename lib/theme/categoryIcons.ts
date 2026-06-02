/**
 * Map a category icon name (string stored in DB) to a Phosphor RN component.
 *
 * Adding a new starter category? Add the icon import + map entry here too.
 */
import {
  Airplane,
  Briefcase,
  Car,
  Coins,
  DotsThreeCircle,
  FileText,
  ForkKnife,
  GameController,
  GasPump,
  Heart,
  type IconProps,
  Package,
  ShoppingBag,
  ShoppingCart,
  Sparkle,
  Television,
} from 'phosphor-react-native';
import type { ComponentType } from 'react';

const map: Record<string, ComponentType<IconProps>> = {
  'fork-knife': ForkKnife,
  car: Car,
  'gas-pump': GasPump,
  television: Television,
  'file-text': FileText,
  'shopping-cart': ShoppingCart,
  package: Package,
  coins: Coins,
  briefcase: Briefcase,
  heart: Heart,
  sparkle: Sparkle,
  'game-controller': GameController,
  airplane: Airplane,
  'shopping-bag': ShoppingBag,
  'dots-three-circle': DotsThreeCircle,
};

/**
 * Resolve an icon name to a component, with a sensible fallback.
 */
export const resolveIcon = (name: string | null | undefined): ComponentType<IconProps> => {
  if (!name) return DotsThreeCircle;
  return map[name] ?? DotsThreeCircle;
};
