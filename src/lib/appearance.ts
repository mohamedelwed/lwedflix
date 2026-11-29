/**
 * The app's look: which design (Classic, or Metro — tiles, dot-matrix type,
 * turnstile motion) and the accent colour. Chosen once (the Windows
 * installer, or the picker on first launch) and changeable in Settings.
 *
 * Pure: no DOM or storage at module level, so the phone app shares it
 * (mobile/lib/appearance.ts keeps it on the phone). src/lib/appearanceDom.ts
 * applies it to a web page.
 */

export type ThemeName = 'classic' | 'metro';

export interface Appearance {
  theme: ThemeName;
  /** #rrggbb, lower case. */
  accent: string;
}

export const THEMES: readonly { id: ThemeName; name: string; description: string }[] = [
  { id: 'classic', name: 'Classic', description: 'Glass, gradients and rounded cards — the original Lwedflix.' },
  { id: 'metro', name: 'Metro', description: 'Flat tiles, dot-matrix type and turnstile motion, in black and white.' },
];

/** The signature orange, the default in both designs. */
export const DEFAULT_ACCENT = '#ff9900';

export const DEFAULT_APPEARANCE: Appearance = { theme: 'classic', accent: DEFAULT_ACCENT };

/**
 * Swatches offered in Settings. Each reads as text on the black background
 * (accent-coloured labels and icons are everywhere) — isReadableAccent().
 */
export const ACCENT_PRESETS: readonly { name: string; value: string }[] = [
  { name: 'Orange', value: '#ff9900' },
  { name: 'Red', value: '#ff5a4e' },
  { name: 'Pink', value: '#ff6fae' },
  { name: 'Violet', value: '#b69cff' },
  { name: 'Blue', value: '#5aaeff' },
  { name: 'Teal', value: '#2fd6c8' },
  { name: 'Green', value: '#5ddb6e' },
  { name: 'Yellow', value: '#ffd60a' },
  { name: 'White', value: '#ffffff' },
];

/** Storage key on the web and the phone. */
export const APPEARANCE_KEY = 'lwedflix:appearance';

const HEX = /^#([0-9a-f]{6})$/i;

export function isThemeName(value: unknown): value is ThemeName {
  return value === 'classic' || value === 'metro';
}

/** #RGB or #RRGGBB → #rrggbb, or null if it isn't a colour. */
export function normalizeHex(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const v = value.trim();
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/i.exec(v);
  if (short) return `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`.toLowerCase();
  return HEX.test(v) ? v.toLowerCase() : null;
}

function channels(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** WCAG relative luminance, 0 (black) to 1 (white). */
export function luminance(hex: string): number {
  const [r, g, b] = channels(hex).map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Contrast of black text on this colour (WCAG ratio, 1–21). */
export function blackTextContrast(hex: string): number {
  return (luminance(hex) + 0.05) / 0.05;
}

/**
 * Whether it reads against black (4.5:1, WCAG AA): as accent-coloured text
 * on the app's black background, and with black text on an accent fill.
 * Darker accents are refused rather than leaving labels unreadable.
 */
export function isReadableAccent(hex: string): boolean {
  return blackTextContrast(hex) >= 4.5;
}

/**
 * The text colour on an accent fill on the desktop. The original orange
 * carries white text, and so does anything as dark; light accents (yellow,
 * white…) switch to black, where white would vanish.
 */
export function accentInk(hex: string): '#ffffff' | '#000000' {
  return luminance(hex) > 0.55 ? '#000000' : '#ffffff';
}

/** Mixes a colour toward another: t = 0 keeps `from`, 1 gives `to`. */
export function mix(from: string, to: string, t: number): string {
  const a = channels(from);
  const b = channels(to);
  return `#${a.map((c, i) => Math.round(c + (b[i] - c) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** The lighter and deeper shades the Classic gradients use, from one accent. */
export function accentShades(accent: string): { light: string; deep: string } {
  if (accent === DEFAULT_ACCENT) return { light: '#ffc24d', deep: '#ff6200' };
  return { light: mix(accent, '#ffffff', 0.3), deep: mix(accent, '#000000', 0.18) };
}

/**
 * A stored or bridged appearance, cleaned; null when there's nothing valid
 * (nothing chosen yet). An accent that's missing or unreadable falls back to
 * the default rather than discarding the theme choice.
 */
export function parseAppearance(value: unknown): Appearance | null {
  let data = value;
  if (typeof data === 'string') {
    try {
      data = JSON.parse(data);
    } catch {
      return null;
    }
  }
  if (!data || typeof data !== 'object') return null;
  const { theme, accent } = data as { theme?: unknown; accent?: unknown };
  if (!isThemeName(theme)) return null;
  const hex = normalizeHex(accent);
  return { theme, accent: hex && isReadableAccent(hex) ? hex : DEFAULT_ACCENT };
}

export function serializeAppearance(appearance: Appearance): string {
  return JSON.stringify({ theme: appearance.theme, accent: appearance.accent });
}
