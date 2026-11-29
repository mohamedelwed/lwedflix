// The desktop app's design tokens (src/app/globals.css), for React Native,
// in the design chosen on first launch or in Settings (lib/appearance.ts):
// Classic, or Metro — flat black, square tiles, Inter Tight and Doto, one
// accent. Built once at start-up; changing the design reloads the app.
import { accentShades } from '@shared/lib/appearance';
import { appearance, isMetro } from '@/lib/appearance';

const { light, deep } = accentShades(appearance.accent);

export const colors = {
  background: isMetro ? '#000000' : '#0a0a0a',
  foreground: '#ffffff',
  accent: appearance.accent,
  accentDeep: deep,
  accentLight: light,
  muted: isMetro ? '#8a8a8a' : '#a1a1aa',
  card: isMetro ? '#111111' : '#141414',
  border: isMetro ? '#222222' : '#262626',
  glass: isMetro ? 'rgba(0, 0, 0, 0.96)' : 'rgba(20, 20, 20, 0.7)',
  hairline: isMetro ? '#1c1c1c' : 'rgba(255, 255, 255, 0.1)',
  white5: 'rgba(255, 255, 255, 0.05)',
  white10: 'rgba(255, 255, 255, 0.1)',
  white20: 'rgba(255, 255, 255, 0.2)',
  white60: 'rgba(255, 255, 255, 0.6)',
  white70: 'rgba(255, 255, 255, 0.7)',
  white90: 'rgba(255, 255, 255, 0.9)',
  star: '#eab308',
  danger: '#ef4444',
  success: '#22c55e',
};

// Metro's tiles are square; full stays round (avatars, dots, badges).
export const radius = isMetro
  ? { sm: 0, md: 0, lg: 0, xl: 0, full: 999 }
  : { sm: 8, md: 12, lg: 16, xl: 24, full: 999 };

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

/** Font families loaded in app/_layout.tsx (Metro only). */
export const fonts = {
  light: 'InterTight_300Light',
  regular: 'InterTight_400Regular',
  semibold: 'InterTight_600SemiBold',
  dots: 'Doto_900Black',
  dotsBold: 'Doto_700Bold',
} as const;

export const type = isMetro
  ? {
      hero: { fontSize: 40, fontFamily: fonts.light, letterSpacing: -1.6, lineHeight: 42, textTransform: 'lowercase' as const },
      h1: { fontSize: 34, fontFamily: fonts.light, letterSpacing: -1.2, textTransform: 'lowercase' as const },
      h2: { fontSize: 24, fontFamily: fonts.light, letterSpacing: -0.6, textTransform: 'lowercase' as const },
      body: { fontSize: 15, lineHeight: 22, fontFamily: fonts.regular },
      small: { fontSize: 13, fontFamily: fonts.regular },
      label: { fontSize: 11, fontFamily: fonts.dotsBold, letterSpacing: 2, textTransform: 'uppercase' as const },
    }
  : {
      hero: { fontSize: 34, fontWeight: '800' as const, letterSpacing: -0.8, lineHeight: 38 },
      h1: { fontSize: 26, fontWeight: '800' as const, letterSpacing: -0.5 },
      h2: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.3 },
      body: { fontSize: 15, lineHeight: 22 },
      small: { fontSize: 13 },
      label: { fontSize: 11, fontWeight: '700' as const, letterSpacing: 1.2, textTransform: 'uppercase' as const },
    };
