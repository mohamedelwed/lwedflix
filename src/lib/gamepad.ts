/**
 * Game controllers: turning what a pad reports each frame into actions —
 * move focus, select, back, switch section, seek. Pure (snapshots in,
 * actions out), so it's testable without a pad; the DOM side is
 * src/components/GamepadNavigation.tsx.
 *
 * Buttons follow the browser's "standard" layout, which Xbox, PlayStation,
 * Switch Pro and most other pads map to.
 */

import type { Direction } from './spatialNavigation';

export type GamepadAction =
  | { type: 'move'; direction: Direction }
  | { type: 'select' }
  | { type: 'back' }
  | { type: 'search' }
  | { type: 'menu' }
  | { type: 'playPause' }
  | { type: 'section'; step: -1 | 1 }
  | { type: 'seek'; seconds: number }
  | { type: 'scroll'; amount: number };

export interface PadSnapshot {
  buttons: readonly boolean[];
  axes: readonly number[];
}

/** Standard-layout button indices. */
export const BUTTON = {
  a: 0, // Xbox A, PlayStation ✕
  b: 1, // Xbox B, PlayStation ○
  x: 2,
  y: 3,
  lb: 4,
  rb: 5,
  lt: 6,
  rt: 7,
  view: 8, // Back / Select / Share
  start: 9, // Menu / Options
  up: 12,
  down: 13,
  left: 14,
  right: 15,
} as const;

/** How far a stick must lean to count as a direction. */
export const STICK_THRESHOLD = 0.5;
/** Right-stick travel below this is ignored (drift). */
export const SCROLL_DEADZONE = 0.2;
/** Holding a direction: first repeat after this, then every REPEAT_RATE. */
export const REPEAT_DELAY = 380;
export const REPEAT_RATE = 110;
/** Pixels scrolled per frame at full right-stick tilt. */
export const SCROLL_SPEED = 22;

const PRESS_ACTIONS: readonly [number, GamepadAction][] = [
  [BUTTON.a, { type: 'select' }],
  [BUTTON.b, { type: 'back' }],
  [BUTTON.y, { type: 'search' }],
  [BUTTON.x, { type: 'menu' }],
  [BUTTON.start, { type: 'playPause' }],
  [BUTTON.lb, { type: 'section', step: -1 }],
  [BUTTON.rb, { type: 'section', step: 1 }],
  [BUTTON.lt, { type: 'seek', seconds: -10 }],
  [BUTTON.rt, { type: 'seek', seconds: 10 }],
];

/** The direction the D-pad or left stick is held, or null. The D-pad wins. */
export function heldDirection(pad: PadSnapshot): Direction | null {
  const b = pad.buttons;
  if (b[BUTTON.up]) return 'up';
  if (b[BUTTON.down]) return 'down';
  if (b[BUTTON.left]) return 'left';
  if (b[BUTTON.right]) return 'right';
  const x = pad.axes[0] ?? 0;
  const y = pad.axes[1] ?? 0;
  if (Math.max(Math.abs(x), Math.abs(y)) < STICK_THRESHOLD) return null;
  if (Math.abs(x) > Math.abs(y)) return x > 0 ? 'right' : 'left';
  return y > 0 ? 'down' : 'up';
}

/**
 * Follows one pad across frames: a button acts once when pressed (not while
 * held); a held direction moves once, then repeats like a held arrow key;
 * the right stick scrolls while tilted.
 */
export function createPadReader() {
  let previous: readonly boolean[] = [];
  let direction: Direction | null = null;
  let nextRepeat = 0;

  return function update(pad: PadSnapshot, now: number): GamepadAction[] {
    const actions: GamepadAction[] = [];

    const held = heldDirection(pad);
    if (held !== direction) {
      direction = held;
      if (held) {
        actions.push({ type: 'move', direction: held });
        nextRepeat = now + REPEAT_DELAY;
      }
    } else if (held && now >= nextRepeat) {
      actions.push({ type: 'move', direction: held });
      nextRepeat = now + REPEAT_RATE;
    }

    for (const [index, action] of PRESS_ACTIONS) {
      if (pad.buttons[index] && !previous[index]) actions.push(action);
    }
    previous = pad.buttons.slice();

    const scroll = pad.axes[3] ?? 0;
    if (Math.abs(scroll) > SCROLL_DEADZONE) {
      const sign = Math.sign(scroll);
      const amount = ((Math.abs(scroll) - SCROLL_DEADZONE) / (1 - SCROLL_DEADZONE)) * SCROLL_SPEED;
      actions.push({ type: 'scroll', amount: Math.round(sign * amount) });
    }
    return actions;
  };
}

/** A browser Gamepad as a snapshot (pressed includes half-pulled triggers). */
export function snapshotOf(pad: { buttons: readonly { pressed: boolean; value: number }[]; axes: readonly number[] }): PadSnapshot {
  return { buttons: pad.buttons.map((b) => b.pressed || b.value > 0.5), axes: pad.axes };
}

/** The app's main sections, in the order LB / RB step through them. */
export const SECTIONS = ['/', '/movies', '/tv', '/anime', '/map', '/watch', '/friends', '/messages', '/watchlist', '/history'] as const;

/** The section `step` away from the one `pathname` is in (wrapping round). */
export function nextSection(pathname: string, step: -1 | 1): string {
  const owner = (path: string) =>
    path === '/' ? pathname === '/' : pathname === path || pathname.startsWith(`${path}/`) || (path === '/movies' && pathname.startsWith('/movie/'));
  const current = Math.max(0, SECTIONS.findIndex(owner));
  return SECTIONS[(current + step + SECTIONS.length) % SECTIONS.length];
}
