import React, { useId } from 'react';

// The wordmark from the launch intro (electron/intro/intro.html), drawn as
// paths on a 100-unit cap height so it needs no font. Keep the two in step.
const GLYPHS = [
  { x: 0, w: 46, d: 'M0 0H18V84H46V100H0Z' },
  { x: 43, w: 84, d: 'M0 0H16L25 62L34 0H50L59 62L68 0H84L69 100H53L42 38L31 100H15Z' },
  { x: 131, w: 44, d: 'M0 0H44V16H18V42H40V58H18V84H44V100H0Z' },
  { x: 182, w: 50, d: 'M0 0H26C41 0 50 10 50 26V74C50 90 41 100 26 100H0ZM18 16V84H25C30 84 32 81 32 74V26C32 19 30 16 25 16Z' },
  { x: 239, w: 42, d: 'M0 0H42V16H18V43H38V59H18V100H0Z' },
  { x: 288, w: 46, d: 'M0 0H18V84H46V100H0Z' },
  { x: 339, w: 18, d: 'M0 0H18V100H0Z' },
  { x: 364, w: 54, d: 'M0 0H19L27 33L35 0H54L38 50L54 100H35L27 67L19 100H0L16 50Z' },
];

// The Metro mark (electron/intro/metro.html): a 5×7 dot-matrix L, with the
// accent dot where the matrix's top-right light sits.
const MARK_DOTS: [number, number][] = [
  [0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6],
  [1, 6], [2, 6], [3, 6], [4, 6],
];

/**
 * The Lwedflix logo, in whichever design is on: Classic's LWEDFLIX wordmark
 * (in the accent colour) or Metro's dot-matrix mark and lowercase
 * wordmark. Both are rendered and the stylesheet shows one (globals.css,
 * .logo-classic / .logo-metro), so it's right from the first paint. Size it
 * with a height class; the width follows.
 */
const LwedflixLogo = ({ className = '' }: { className?: string }) => {
  const gradient = `lwedflix-fill-${useId().replace(/:/g, '')}`;
  return (
    <>
      <svg viewBox="0 0 418 100" className={`logo-classic ${className}`} role="img" aria-label="Lwedflix">
        <defs>
          <linearGradient id={gradient} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--accent-light, #ffc24d)' }} />
            <stop offset="0.45" style={{ stopColor: 'var(--accent, #ff9900)' }} />
            <stop offset="1" style={{ stopColor: 'var(--accent-deep, #ff6200)' }} />
          </linearGradient>
        </defs>
        {GLYPHS.map((g) => (
          <path key={g.x} d={g.d} transform={`translate(${g.x} 0)`} fill={`url(#${gradient})`} fillRule="evenodd" />
        ))}
      </svg>
      <svg viewBox="0 0 520 84" className={`logo-metro ${className}`} role="img" aria-label="Lwedflix">
        {MARK_DOTS.map(([c, r]) => (
          <circle key={`${c}-${r}`} cx={6 + c * 12} cy={6 + r * 12} r={5} fill="#fff" />
        ))}
        <circle cx={54} cy={6} r={5} style={{ fill: 'var(--accent, #ff9900)' }} />
        <text
          x={84}
          y={80}
          fill="#fff"
          // Exactly this wide whatever the font's metrics, so it never clips.
          textLength={436}
          lengthAdjust="spacingAndGlyphs"
          style={{ fontFamily: 'var(--font-doto), monospace', fontWeight: 900, fontSize: 96, letterSpacing: '-2px' }}
        >
          lwedflix
        </text>
      </svg>
    </>
  );
};

export default LwedflixLogo;
