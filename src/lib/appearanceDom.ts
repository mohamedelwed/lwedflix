'use client';

/**
 * The appearance (src/lib/appearance.ts) on a web page: where it's kept, and
 * putting it on <html> as `data-theme` plus the `--accent` colours that the
 * whole stylesheet reads.
 *
 * Kept in localStorage. The desktop app also keeps a copy in the main
 * process (electron/settings.js), because the launch intro plays before
 * this page exists, and the Windows installer's choice arrives that way:
 * the preload hands it over as `window.lwedflixAppearance.initial`. It's put
 * on the page before the first paint by src/lib/bootScript.ts.
 */

import { useSyncExternalStore } from 'react';
import { APPEARANCE_KEY, DEFAULT_APPEARANCE, accentInk, accentShades, parseAppearance, serializeAppearance, type Appearance } from './appearance';

declare global {
  interface Window {
    /** Desktop only (electron/preload.js). */
    lwedflixAppearance?: {
      /** What the main process has saved, or null if nothing was chosen. */
      initial: unknown;
      save(appearance: Appearance): void;
    };
  }
}

const listeners = new Set<() => void>();

function readStored(): Appearance | null {
  try {
    return parseAppearance(localStorage.getItem(APPEARANCE_KEY));
  } catch {
    return null;
  }
}

/** The chosen appearance, or null when nothing has been chosen yet. */
export function readAppearance(): Appearance | null {
  if (typeof window === 'undefined') return null;
  return readStored() ?? parseAppearance(window.lwedflixAppearance?.initial ?? null);
}

export function applyAppearance(appearance: Appearance): void {
  const root = document.documentElement;
  const { light, deep } = accentShades(appearance.accent);
  root.dataset.theme = appearance.theme;
  root.style.setProperty('--accent', appearance.accent);
  root.style.setProperty('--accent-light', light);
  root.style.setProperty('--accent-deep', deep);
  root.style.setProperty('--accent-ink', accentInk(appearance.accent));
}

/**
 * Metro's turnstile swings each page in with a transform, which resize
 * observers don't see. Things placed by measuring the page (the video
 * player, portaled over its placeholder) re-measure on window resize, so
 * one is announced when a page lands. Returns the cleanup.
 */
export function watchPageTransitions(): () => void {
  const onEnd = (event: AnimationEvent) => {
    if (event.animationName === 'lwf-turnstile') window.dispatchEvent(new Event('resize'));
  };
  document.addEventListener('animationend', onEnd);
  return () => document.removeEventListener('animationend', onEnd);
}

/** Saves and applies it, here and in the desktop app's main process. */
export function saveAppearance(appearance: Appearance): void {
  try {
    localStorage.setItem(APPEARANCE_KEY, serializeAppearance(appearance));
  } catch {
    // Storage blocked: it still applies for this visit.
  }
  applyAppearance(appearance);
  try {
    window.lwedflixAppearance?.save({ theme: appearance.theme, accent: appearance.accent });
  } catch {
    // Not the desktop app, or its bridge refused: the page copy still holds.
  }
  cached = undefined;
  listeners.forEach((listener) => listener());
}

let cached: { key: string; value: Appearance | null } | undefined;

function snapshot(): Appearance | null {
  const value = readAppearance();
  const key = value ? serializeAppearance(value) : '';
  if (!cached || cached.key !== key) cached = { key, value };
  return cached.value;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === APPEARANCE_KEY) {
      cached = undefined;
      const next = readAppearance();
      if (next) applyAppearance(next);
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** The chosen appearance; null before one is chosen, and while rendering on the server. */
export function useChosenAppearance(): Appearance | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

/** The appearance in effect: the chosen one, else Classic in orange. */
export function useAppearance(): Appearance {
  return useChosenAppearance() ?? DEFAULT_APPEARANCE;
}
