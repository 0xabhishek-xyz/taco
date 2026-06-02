/**
 * Tailwind config — Taco
 *
 * NativeWind v4 preset. Theme extensions mirror lib/theme/tokens.ts.
 * If you add a token, add it here too — the two stay in lockstep.
 */
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './features/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Surfaces
        bg: '#EFE9D7',
        'bg-soft': '#FBF8F2',
        card: '#FFFFFF',
        hairline: '#E3DCC6',
        'hairline-soft': '#EBE5D2',

        // Brand — teal
        teal: {
          DEFAULT: '#1A4845',
          soft: '#245A56',
          deep: '#103633',
        },

        // Primary action — orange
        orange: {
          DEFAULT: '#FF6E33',
          deep: '#E25719',
          soft: '#FFE7D5',
          tint: '#FFEFE0',
        },

        // Secondary — mint
        mint: {
          DEFAULT: '#97C5B0',
          light: '#C8DDD0',
          tint: '#E6F0EA',
          deep: '#6A9B83',
        },

        // Bucket halos
        personal: {
          DEFAULT: '#A7B8D9',
          deep: '#4A5E8C',
        },
        business: {
          DEFAULT: '#7A9075',
          deep: '#3F5640',
        },

        // Ink
        ink: {
          DEFAULT: '#1A2E2B',
          mid: '#4A5E5A',
          soft: '#7E8985',
          faint: '#B0B8B5',
        },

        rose: {
          DEFAULT: '#C25B5B',
          deep: '#9C4444',
        },
      },
      fontFamily: {
        sans: ['Quicksand_400Regular', 'System'],
        'sans-medium': ['Quicksand_500Medium', 'System'],
        'sans-semibold': ['Quicksand_600SemiBold', 'System'],
        'sans-bold': ['Quicksand_700Bold', 'System'],
      },
      borderRadius: {
        pill: '999px',
      },
    },
  },
  plugins: [],
};
