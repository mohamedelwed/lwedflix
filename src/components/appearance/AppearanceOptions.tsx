'use client';

import React, { useId, useState } from 'react';
import { Check } from 'lucide-react';
import { ACCENT_PRESETS, THEMES, isReadableAccent, normalizeHex, type Appearance, type ThemeName } from '@/lib/appearance';

/**
 * Pick a design and an accent colour: the first-launch picker and Settings
 * both use it. Controlled; nothing is saved here.
 */
const AppearanceOptions = ({ value, onChange }: { value: Appearance; onChange: (next: Appearance) => void }) => {
  const customId = useId();
  const [customError, setCustomError] = useState(false);
  const isPreset = ACCENT_PRESETS.some((p) => p.value === value.accent);

  const setCustom = (raw: string) => {
    const hex = normalizeHex(raw);
    if (!hex) return;
    if (!isReadableAccent(hex)) {
      setCustomError(true);
      return;
    }
    setCustomError(false);
    onChange({ ...value, accent: hex });
  };

  return (
    <div className="space-y-8">
      <fieldset>
        <legend className="text-xs font-bold text-white/40 uppercase tracking-[0.2em] mb-3">Design</legend>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="radiogroup">
          {THEMES.map((theme) => {
            const selected = value.theme === theme.id;
            return (
              <button
                key={theme.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onChange({ ...value, theme: theme.id })}
                className={`group text-left rounded-2xl border p-3 transition-colors ${
                  selected ? 'border-accent bg-accent/5' : 'border-white/10 hover:border-white/25 bg-white/[0.02]'
                }`}
              >
                <ThemePreview theme={theme.id} accent={value.accent} />
                <span className="mt-3 flex items-center justify-between gap-2">
                  <span className="text-[15px] font-bold text-white">{theme.name}</span>
                  {selected && (
                    <span className="w-5 h-5 rounded-full bg-accent text-[var(--accent-ink,#fff)] flex items-center justify-center">
                      <Check size={13} strokeWidth={3} />
                    </span>
                  )}
                </span>
                <span className="mt-1 block text-[12px] leading-snug text-white/50">{theme.description}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className="text-xs font-bold text-white/40 uppercase tracking-[0.2em] mb-3">Accent colour</legend>
        <div className="flex flex-wrap items-center gap-2.5">
          {ACCENT_PRESETS.map((preset) => {
            const selected = value.accent === preset.value;
            return (
              <button
                key={preset.value}
                type="button"
                aria-label={preset.name}
                aria-pressed={selected}
                title={preset.name}
                onClick={() => {
                  setCustomError(false);
                  onChange({ ...value, accent: preset.value });
                }}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition-transform hover:scale-110 ${
                  selected ? 'ring-2 ring-white ring-offset-2 ring-offset-[#0a0a0a]' : ''
                }`}
                style={{ background: preset.value }}
              >
                {selected && <Check size={15} strokeWidth={3} color="#000" />}
              </button>
            );
          })}
          <label
            htmlFor={customId}
            className={`relative h-9 px-3 rounded-full border flex items-center gap-2 text-[12px] font-semibold cursor-pointer ${
              !isPreset ? 'border-white text-white' : 'border-white/15 text-white/60 hover:text-white'
            }`}
          >
            <span className="w-4 h-4 rounded-full border border-white/30" style={{ background: value.accent }} />
            Custom
            <input
              id={customId}
              type="color"
              value={value.accent}
              onChange={(e) => setCustom(e.target.value)}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </label>
        </div>
        <p className={`mt-3 text-[12px] ${customError ? 'text-red-400' : 'text-white/40'}`}>
          {customError
            ? 'That colour is too dark to read on the black background — try a lighter one.'
            : 'Orange is the original Lwedflix colour.'}
        </p>
      </fieldset>
    </div>
  );
};

/** A tiny sketch of each design, in the chosen accent. */
const ThemePreview = ({ theme, accent }: { theme: ThemeName; accent: string }) => {
  if (theme === 'metro') {
    return (
      <span aria-hidden="true" className="block aspect-[16/9] w-full overflow-hidden bg-black p-3" style={{ borderRadius: 0 }}>
        <span className="block text-[22px] leading-none font-light tracking-tight text-white" style={{ fontFamily: 'var(--font-inter-tight), sans-serif' }}>
          home <span className="text-white/20">movies</span>
        </span>
        <span className="mt-2 grid grid-cols-4 gap-1">
          <span className="col-span-2 row-span-2 h-[46px] bg-[#151515] [background-image:radial-gradient(#2a2a2a_1px,transparent_1.2px)] [background-size:5px_5px]" />
          <span className="h-[21px] bg-white" />
          <span className="h-[21px] bg-[#1d1d1d] relative">
            <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full" style={{ background: accent }} />
          </span>
          <span className="h-[21px] bg-[#111]" />
          <span className="h-[21px] bg-[#1a1a1a]" />
        </span>
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className="block aspect-[16/9] w-full overflow-hidden p-3 bg-[#0a0a0a]"
      // Inline radii: the Metro design squares off rounded utilities.
      style={{ borderRadius: 12, backgroundImage: `radial-gradient(70% 60% at 30% 0%, ${accent}33, transparent 70%)` }}
    >
      <span className="block h-2.5 w-16 rounded-full" style={{ background: accent }} />
      <span className="mt-2 flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-[52px] flex-1 bg-white/[0.07] border border-white/10" style={{ borderRadius: 8 }} />
        ))}
      </span>
      <span className="mt-2 block h-5 w-20 rounded-full" style={{ background: accent }} />
    </span>
  );
};

export default AppearanceOptions;
