'use client';

import React from 'react';
import { Gamepad2, Settings } from 'lucide-react';
import PageShell from '@/components/ui/PageShell';
import AppearanceSettings from '@/components/appearance/AppearanceSettings';

const CONTROLS: [string, string][] = [
  ['D-pad / left stick', 'Move between things on screen'],
  ['A', 'Open or press the highlighted thing'],
  ['B', 'Back — closes what’s open first'],
  ['LB / RB', 'Previous / next section'],
  ['Y', 'Search'],
  ['X', 'Jump to the sidebar'],
  ['Start', 'Play / pause'],
  ['LT / RT', 'Back / forward 10 seconds'],
  ['Right stick', 'Scroll'],
];

export default function SettingsPage() {
  return (
    <PageShell icon={Settings} title="Settings" subtitle="How Lwedflix looks and plays on this device." width="narrow">
      <div className="space-y-6">
        <AppearanceSettings />

        <section className="p-6 rounded-3xl bg-white/[0.02] border border-white/5 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent/20 rounded-xl flex items-center justify-center text-accent">
              <Gamepad2 size={20} />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Controller</h2>
              <p className="text-muted text-xs">Plug in or pair any Xbox, PlayStation or Switch Pro controller — it works straight away.</p>
            </div>
          </div>
          <dl className="grid grid-cols-[minmax(0,10rem)_1fr] gap-x-4 gap-y-2.5 text-[13px]">
            {CONTROLS.map(([button, action]) => (
              <React.Fragment key={button}>
                <dt className="font-bold text-white">{button}</dt>
                <dd className="text-white/60">{action}</dd>
              </React.Fragment>
            ))}
          </dl>
        </section>
      </div>
    </PageShell>
  );
}
