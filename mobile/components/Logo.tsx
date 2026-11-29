import React from 'react';
import { Text, View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { isMetro } from '@/lib/appearance';
import { colors, fonts } from '@/theme';

// The LWEDFLIX wordmark (src/components/LwedflixLogo.tsx), drawn as paths on
// a 100-unit cap height. Keep the two in step.
const GLYPHS = [
  { x: 0, d: 'M0 0H18V84H46V100H0Z' },
  { x: 43, d: 'M0 0H16L25 62L34 0H50L59 62L68 0H84L69 100H53L42 38L31 100H15Z' },
  { x: 131, d: 'M0 0H44V16H18V42H40V58H18V84H44V100H0Z' },
  { x: 182, d: 'M0 0H26C41 0 50 10 50 26V74C50 90 41 100 26 100H0ZM18 16V84H25C30 84 32 81 32 74V26C32 19 30 16 25 16Z' },
  { x: 239, d: 'M0 0H42V16H18V43H38V59H18V100H0Z' },
  { x: 288, d: 'M0 0H18V84H46V100H0Z' },
  { x: 339, d: 'M0 0H18V100H0Z' },
  { x: 364, d: 'M0 0H19L27 33L35 0H54L38 50L54 100H35L27 67L19 100H0L16 50Z' },
];

// Metro's mark: a 5×7 dot-matrix L, the accent dot at its top right.
export const MARK_DOTS: [number, number][] = [
  [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
  [1, 6], [2, 6], [3, 6], [4, 6],
];

/** The dot-matrix L on its own (Metro), `height` tall. */
export function Mark({ height = 20 }: { height?: number }) {
  return (
    <Svg width={(height * 60) / 84} height={height} viewBox="0 0 60 84">
      {MARK_DOTS.map(([c, r]) => (
        <Circle key={`${c}-${r}`} cx={6 + c * 12} cy={6 + r * 12} r={5.2} fill="#fff" />
      ))}
      <Circle cx={54} cy={6} r={5.2} fill={colors.accent} />
    </Svg>
  );
}

export default function Logo({ height = 20 }: { height?: number }) {
  if (isMetro) {
    return (
      <View accessible accessibilityLabel="Lwedflix" style={{ flexDirection: 'row', alignItems: 'flex-end', gap: height * 0.35 }}>
        <Mark height={height} />
        <Text style={{ color: '#fff', fontFamily: fonts.dots, fontSize: height * 1.15, lineHeight: height * 1.15, marginBottom: -height * 0.12 }}>
          lwedflix
        </Text>
      </View>
    );
  }
  return (
    <Svg width={(height * 418) / 100} height={height} viewBox="0 0 418 100" accessibilityLabel="Lwedflix">
      <Defs>
        <LinearGradient id="lwedflixFill" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={colors.accentLight} />
          <Stop offset="0.45" stopColor={colors.accent} />
          <Stop offset="1" stopColor={colors.accentDeep} />
        </LinearGradient>
      </Defs>
      {GLYPHS.map((g) => (
        <Path key={g.x} d={g.d} transform={`translate(${g.x} 0)`} fill="url(#lwedflixFill)" fillRule="evenodd" />
      ))}
    </Svg>
  );
}
