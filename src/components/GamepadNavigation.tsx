'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { createPadReader, nextSection, snapshotOf, type GamepadAction } from '@/lib/gamepad';
import { pickFirst, pickNext, type Box, type Direction } from '@/lib/spatialNavigation';

/**
 * Game controller support for the desktop app (and any browser with the
 * Gamepad API). Plug in a pad and:
 *
 *   D-pad / left stick  move between things on screen
 *   A                   press the focused thing
 *   B                   back: close what's open, else the previous page
 *   LB / RB             previous / next section (Home, Movies, TV…)
 *   Y                   search        X  jump to the sidebar
 *   Start               play / pause  LT / RT  back / forward 10 s
 *   Right stick         scroll
 *
 * In the fullscreen player, left/right seek and A plays or pauses until
 * up/down steps into the control bar. A focus ring shows only while the pad
 * is in use; touching the mouse hides it. Renders nothing.
 */
const GamepadNavigation = () => {
  const router = useRouter();
  const pathname = usePathname();
  const pathnameRef = useRef(pathname);
  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    // In the Android TV app a controller's D-pad and buttons already arrive
    // as remote keys (its own navigation handles them); reading the pad too
    // would move twice per press.
    if ('lwedflixTv' in window) return;

    const readers = new Map<number, ReturnType<typeof createPadReader>>();
    let frame = 0;
    const root = document.documentElement;

    const perform = (action: GamepadAction) => {
      root.classList.add('gamepad-active');
      switch (action.type) {
        case 'move':
          return move(action.direction);
        case 'select':
          return select();
        case 'back':
          return back(() => router.back());
        case 'section':
          return router.push(nextSection(pathnameRef.current, action.step));
        case 'search': {
          const field = document.querySelector<HTMLInputElement>('input[type="search"], input[name="q"], input[placeholder*="earch"]');
          if (field) return focusEl(field);
          return router.push('/search');
        }
        case 'menu': {
          const nav = document.querySelector<HTMLElement>('aside nav a[href], aside a[href]');
          if (nav) focusEl(nav);
          return;
        }
        case 'playPause':
          return window.lwedflixPlayer?.command({ action: 'toggle' });
        case 'seek':
          return window.lwedflixPlayer?.command({ action: 'seekBy', delta: action.seconds });
        case 'scroll':
          root.classList.remove('gamepad-active');
          return window.scrollBy({ top: action.amount });
      }
    };

    const tick = () => {
      frame = 0;
      const pads = navigator.getGamepads();
      let any = false;
      for (const pad of pads) {
        if (!pad || !pad.connected) continue;
        any = true;
        let reader = readers.get(pad.index);
        if (!reader) readers.set(pad.index, (reader = createPadReader()));
        for (const action of reader(snapshotOf(pad), performance.now())) perform(action);
      }
      // Keeps polling while a pad is connected (paused with the window hidden).
      if (any) frame = requestAnimationFrame(tick);
    };
    const start = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onDisconnect = (event: GamepadEvent) => readers.delete(event.gamepad.index);
    const hideRing = () => root.classList.remove('gamepad-active');

    window.addEventListener('gamepadconnected', start);
    window.addEventListener('gamepaddisconnected', onDisconnect);
    window.addEventListener('mousemove', hideRing, { passive: true });
    window.addEventListener('focus', start);
    // A pad already plugged in before the page loaded reports on first input.
    if ([...navigator.getGamepads()].some(Boolean)) start();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('gamepadconnected', start);
      window.removeEventListener('gamepaddisconnected', onDisconnect);
      window.removeEventListener('mousemove', hideRing);
      window.removeEventListener('focus', start);
      hideRing();
    };
  }, [router]);

  return null;
};

function activeElement(): HTMLElement | null {
  const el = document.activeElement;
  return el instanceof HTMLElement && el !== document.body ? el : null;
}

function focusEl(el: HTMLElement, direction?: Direction) {
  el.focus({ preventScroll: true });
  el.scrollIntoView({
    block: !direction || direction === 'up' || direction === 'down' ? 'center' : 'nearest',
    inline: 'nearest',
    behavior: 'smooth',
  });
}

function move(direction: Direction) {
  const active = activeElement();
  const scope = currentScope();
  const inScope = active !== null && scope.contains(active);
  const player = document.fullscreenElement;

  // Fullscreen player with nothing focused: left/right seek, up/down enter
  // the control bar.
  if (player && !inScope) {
    if (direction === 'left' || direction === 'right') {
      window.lwedflixPlayer?.command({ action: 'seekBy', delta: direction === 'left' ? -10 : 10 });
      return;
    }
    const first = focusables(player)[0];
    if (first) focusEl(first);
    return;
  }

  // Inside text, left/right move the caret until its end.
  if (active && isTextField(active) && (direction === 'left' || direction === 'right') && !atEdge(active, direction)) {
    const field = active as HTMLInputElement;
    const at = (field.selectionStart ?? 0) + (direction === 'left' ? -1 : 1);
    try {
      field.setSelectionRange(at, at);
    } catch {
      // No selection on this input type.
    }
    return;
  }

  const candidates = focusables(scope)
    .filter((el) => el !== active)
    .map((el) => ({ item: el, box: boxOf(el) }));
  const next = inScope ? pickNext(boxOf(active!), candidates, direction) : pickFirst(candidates.filter(({ box }) => onScreen(box)));

  if (next) focusEl(next, direction);
  else if (player && direction === 'down') active?.blur();
  else if (scope === document.body && (direction === 'up' || direction === 'down')) {
    window.scrollBy({ top: (direction === 'down' ? 0.6 : -0.6) * window.innerHeight, behavior: 'smooth' });
  }
}

function select() {
  const active = activeElement();
  const scope = currentScope();
  if (active && scope.contains(active)) {
    if (isTextField(active)) {
      // Enter in a field submits its form, as the keyboard would.
      const form = (active as HTMLInputElement).form;
      if (form) form.requestSubmit();
      else active.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    } else {
      active.click();
    }
    return;
  }
  if (document.fullscreenElement) {
    window.lwedflixPlayer?.command({ action: 'toggle' });
    return;
  }
  move('down');
}

/** Close the innermost open thing, else go back a page. */
function back(goBack: () => void) {
  const active = activeElement();
  if (active && isTextField(active)) {
    active.blur();
    return;
  }
  const layer = topLayer();
  if (layer) {
    // Modals close on Escape, or when their backdrop is clicked.
    const before = layer.isConnected;
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    requestAnimationFrame(() => {
      if (before && layer.isConnected) (layer.firstElementChild as HTMLElement | null)?.click();
    });
    return;
  }
  if (document.fullscreenElement) {
    void document.exitFullscreen();
    return;
  }
  goBack();
}

/** Where focus moves: the fullscreen player, an open modal, or the page. */
function currentScope(): HTMLElement {
  const fullscreen = document.fullscreenElement;
  if (fullscreen instanceof HTMLElement) return fullscreen;
  return topLayer() ?? document.body;
}

/**
 * The newest modal: modals are portaled to <body> (ModalPortal) as a
 * fixed, full-window layer, unlike the app's own frame.
 */
function topLayer(): HTMLElement | null {
  const layers = [...document.body.children].filter((el): el is HTMLElement => {
    if (!(el instanceof HTMLElement) || el.tagName === 'SCRIPT') return false;
    const style = getComputedStyle(el);
    if (style.position !== 'fixed' || style.display === 'none' || style.visibility === 'hidden') return false;
    const rect = el.getBoundingClientRect();
    return rect.width >= window.innerWidth * 0.9 && rect.height >= window.innerHeight * 0.9 && focusables(el).length > 0;
  });
  return layers.at(-1) ?? null;
}

const FOCUSABLE = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'summary',
  '[tabindex]:not([tabindex="-1"])',
  '[contenteditable="true"]',
].join(',');

function focusables(scope: ParentNode): HTMLElement[] {
  return [...scope.querySelectorAll<HTMLElement>(FOCUSABLE)].filter(isShown);
}

function isShown(el: HTMLElement): boolean {
  if (el.closest('[inert], [aria-hidden="true"]')) return false;
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  if (typeof el.checkVisibility === 'function') return el.checkVisibility({ visibilityProperty: true });
  return getComputedStyle(el).visibility !== 'hidden';
}

function boxOf(el: HTMLElement): Box {
  const { left, top, right, bottom } = el.getBoundingClientRect();
  return { left, top, right, bottom };
}

function onScreen(box: Box): boolean {
  return box.bottom > 0 && box.right > 0 && box.top < window.innerHeight && box.left < window.innerWidth;
}

function isTextField(el: Element): el is HTMLInputElement | HTMLTextAreaElement {
  if (el instanceof HTMLTextAreaElement) return true;
  if (!(el instanceof HTMLInputElement)) return (el as HTMLElement).isContentEditable;
  return !['button', 'checkbox', 'radio', 'range', 'submit', 'reset', 'color', 'file', 'image'].includes(el.type);
}

function atEdge(el: HTMLElement, direction: Direction): boolean {
  if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement)) return true;
  try {
    const { selectionStart, selectionEnd, value } = el;
    if (selectionStart === null || selectionEnd === null) return true;
    return direction === 'left' ? selectionStart === 0 : selectionEnd === value.length;
  } catch {
    return true;
  }
}

export default GamepadNavigation;
