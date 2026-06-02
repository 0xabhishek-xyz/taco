/**
 * Taco — Design Tokens v1.1 (locked 2026-05-24)
 *
 * Single source of truth for color, type, spacing, radius, shadow.
 * Mirrors `project_taco_design_tokens.md` and `Taco_UI_Prototype_v1.1.html`.
 *
 * Do not introduce new colors. If a new tone is needed, raise it for the
 * lead's review first — palette is intentionally narrow.
 */

export const color = {
  // Surfaces
  bg: '#EFE9D7', // warm cream canvas
  bgSoft: '#FBF8F2', // lighter cream
  card: '#FFFFFF',
  hairline: '#E3DCC6',
  hairlineSoft: '#EBE5D2',

  // Brand — teal
  teal: '#1A4845', // brand deep, hero cards
  tealSoft: '#245A56',
  tealDeep: '#103633', // lock screen bg

  // Primary action — orange (the ONLY saturated color, used sparingly)
  orange: '#FF6E33',
  orangeDeep: '#E25719', // hover / pressed
  orangeSoft: '#FFE7D5', // tinted icon tile bg
  orangeTint: '#FFEFE0',

  // Secondary accent — mint
  mint: '#97C5B0',
  mintLight: '#C8DDD0',
  mintTint: '#E6F0EA',
  mintDeep: '#6A9B83',

  // Bucket halos (Personal vs Business)
  personal: '#A7B8D9',
  personalDeep: '#4A5E8C',
  business: '#7A9075',
  businessDeep: '#3F5640',

  // Text — ink scale
  ink: '#1A2E2B', // primary text
  inkMid: '#4A5E5A',
  inkSoft: '#7E8985',
  inkFaint: '#B0B8B5',

  // Status (used sparingly — informational, not decorative)
  rose: '#C25B5B',
  roseDeep: '#9C4444',
} as const;

export type ColorToken = keyof typeof color;

/**
 * Spacing — 4pt grid. Do not deviate.
 */
export const space = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  '4xl': 32,
  '5xl': 40,
  '6xl': 48,
  '7xl': 64,
} as const;

/**
 * Radius scale.
 */
export const radius = {
  xs: 8,
  sm: 12,
  md: 14, // tinted icon tiles
  lg: 16, // standard cards
  xl: 20, // hero cards
  '2xl': 24, // sheets
  pill: 999,
} as const;

/**
 * Typography — Quicksand (loaded Day 2 via expo-font).
 *
 * Indian number format on amounts: `₹1,25,000` not `₹125,000`.
 * Tabular numerals on all currency: fontVariant: ['tabular-nums'].
 */
export const type = {
  family: {
    sans: 'Quicksand', // loaded Day 2
    sansFallback: 'System',
  },
  weight: {
    regular: '400',
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  size: {
    micro: 10, // uppercase labels, +10% tracking
    caption: 12,
    body: 14,
    headline: 16,
    title: 22,
    display: 40, // hero amounts
  },
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 1,
    micro: 1.5,
  },
} as const;

/**
 * Shadow — warm-tinted, subtle. Two levels only.
 */
export const shadow = {
  card: {
    shadowColor: '#3C2814',
    shadowOpacity: 0.08,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 16,
    elevation: 2, // Android
  },
  elevated: {
    shadowColor: '#3C2814',
    shadowOpacity: 0.12,
    shadowOffset: { width: 0, height: 14 },
    shadowRadius: 32,
    elevation: 6, // Android — Pending Stack hero
  },
} as const;

/**
 * Motion — duration in ms.
 *
 * Spring physics live in component code (Reanimated config).
 * These are timing-based defaults.
 */
export const motion = {
  buttonPress: 150,
  cardSwipeOff: 320,
  stackReshuffle: 380,
  cardExpand: 280,
  reducedMotionFade: 100,
} as const;

/**
 * Aggregate tokens object — import as a single namespace where convenient.
 */
export const tokens = {
  color,
  space,
  radius,
  type,
  shadow,
  motion,
} as const;
