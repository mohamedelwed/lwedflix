'use client';

import React from 'react';
import { Palette } from 'lucide-react';
import { saveAppearance, useAppearance } from '@/lib/appearanceDom';
import AppearanceOptions from './AppearanceOptions';

/**
 * Settings → Appearance. Changes apply at once and are saved; on the
 * desktop the next launch's intro follows the design.
 */
const AppearanceSettings = () => {
  const appearance = useAppearance();
  return (
    <section className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-accent/20 rounded-xl flex items-center justify-center text-accent">
          <Palette size={20} />
        </div>
        <div>
          <h2 className="text-lg font-bold text-white">Appearance</h2>
          <p className="text-muted text-xs">The design and accent colour, on this device.</p>
        </div>
      </div>
      <AppearanceOptions value={appearance} onChange={saveAppearance} />
    </section>
  );
};

export default AppearanceSettings;
