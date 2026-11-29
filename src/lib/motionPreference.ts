'use client';

/**
 * Animations on or off (the button next to search, src/components/
 * MotionToggle.tsx). Off puts `motion-off` on <html>, which stops every CSS
 * animation and transition (globals.css), and tells Framer Motion to skip
 * its own (src/components/MotionSettings.tsx). Kept in localStorage, and
 * applied before the first paint by src/lib/bootScript.ts.
 */

import { useSyncExternalStore } from 'react';
import { MOTION_KEY } from './bootScript';

const listeners = new Set<() => void>();

export function animationsOff(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return localStorage.getItem(MOTION_KEY) === 'off';
  } catch {
    return document.documentElement.classList.contains('motion-off');
  }
}

export function setAnimationsOff(off: boolean): void {
  try {
    if (off) localStorage.setItem(MOTION_KEY, 'off');
    else localStorage.removeItem(MOTION_KEY);
  } catch {
    // Storage blocked: it still applies for this visit.
  }
  document.documentElement.classList.toggle('motion-off', off);
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === MOTION_KEY) {
      document.documentElement.classList.toggle('motion-off', animationsOff());
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

/** Whether animations are off; false while rendering on the server. */
export function useAnimationsOff(): boolean {
  return useSyncExternalStore(subscribe, animationsOff, () => false);
}

