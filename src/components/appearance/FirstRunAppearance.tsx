'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { DEFAULT_APPEARANCE, type Appearance } from '@/lib/appearance';
import { applyAppearance, readAppearance, saveAppearance, useChosenAppearance, watchPageTransitions } from '@/lib/appearanceDom';
import AppearanceOptions from './AppearanceOptions';

const noSubscribe = () => () => {};

/**
 * Asks which design to use the first time the app opens (unless the
 * Windows installer already asked), and keeps the chosen one applied: the
 * <head> script in app/layout.tsx sets the theme before the first paint,
 * and this fills in the accent shades it leaves out. Choices preview live
 * behind the dialog.
 */
const FirstRunAppearance = () => {
  const chosen = useChosenAppearance();
  // False while rendering on the server and hydrating, true after.
  const mounted = useSyncExternalStore(noSubscribe, () => true, () => false);
  const [draft, setDraft] = useState<Appearance>(DEFAULT_APPEARANCE);

  useEffect(() => watchPageTransitions(), []);

  useEffect(() => {
    const current = readAppearance();
    if (current) {
      applyAppearance(current);
      // The installer's choice arrives from the desktop shell; keep it here
      // too, so the page and the shell agree from now on.
      try {
        if (!localStorage.getItem('lwedflix:appearance')) saveAppearance(current);
      } catch {
        // Storage blocked: applied for this visit.
      }
    }
  }, []);

  const asking = mounted && chosen === null;

  // Live preview while choosing.
  useEffect(() => {
    if (asking) applyAppearance(draft);
  }, [asking, draft]);

  if (!asking) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="first-run-title"
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto"
    >
      <div className="w-full max-w-[640px] rounded-3xl bg-[#0f0f0f] border border-white/10 p-6 sm:p-8 shadow-2xl">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-accent">Welcome to Lwedflix</p>
        <h1 id="first-run-title" className="mt-2 text-2xl font-bold text-white">
          Choose your design
        </h1>
        <p className="mt-1 text-sm text-white/50">You can change both any time in Settings.</p>
        <div className="mt-6">
          <AppearanceOptions value={draft} onChange={setDraft} />
        </div>
        <button
          type="button"
          autoFocus
          onClick={() => saveAppearance(draft)}
          className="mt-8 w-full h-12 rounded-xl bg-accent text-[var(--accent-ink,#fff)] font-bold hover:bg-accent/90 transition-colors"
        >
          Continue
        </button>
      </div>
    </div>
  );
};

export default FirstRunAppearance;
