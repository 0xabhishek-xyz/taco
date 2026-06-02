/**
 * Map a category color token to a (bg, fg) pair for the tinted icon tile.
 *
 * Used by IconTile. Keeps the palette consistent across category UI.
 */
import { tokens } from './tokens';

export type CategoryColorToken =
  | 'mint'
  | 'orange'
  | 'rose'
  | 'ink'
  | 'teal'
  | 'personal'
  | 'business';

export interface ColorPair {
  bg: string;
  fg: string;
}

export const categoryColor = (token: string): ColorPair => {
  switch (token as CategoryColorToken) {
    case 'mint':
      return { bg: tokens.color.mintTint, fg: tokens.color.mintDeep };
    case 'orange':
      return { bg: tokens.color.orangeSoft, fg: tokens.color.orangeDeep };
    case 'rose':
      return { bg: '#F8E2E2', fg: tokens.color.roseDeep };
    case 'ink':
      return { bg: tokens.color.hairlineSoft, fg: tokens.color.ink };
    case 'teal':
      return { bg: '#D9E8E6', fg: tokens.color.teal };
    case 'personal':
      return { bg: '#DCE4F0', fg: tokens.color.personalDeep };
    case 'business':
      return { bg: '#D8E0D6', fg: tokens.color.businessDeep };
    default:
      return { bg: tokens.color.hairlineSoft, fg: tokens.color.ink };
  }
};
