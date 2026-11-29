'use client';

import React from 'react';
import { Zap, ZapOff } from 'lucide-react';
import { setAnimationsOff, useAnimationsOff } from '@/lib/motionPreference';

/** The button next to search that turns the app's animations off and on. */
const MotionToggle = ({ className = '' }: { className?: string }) => {
  const off = useAnimationsOff();
  const label = off ? 'Turn animations on' : 'Turn animations off';
  return (
    <button
      type="button"
      onClick={() => setAnimationsOff(!off)}
      aria-pressed={off}
      aria-label={label}
      title={label}
      className={`shrink-0 flex items-center justify-center text-white/60 hover:text-white transition-colors ${className}`}
    >
      {off ? <ZapOff size={16} /> : <Zap size={16} />}
    </button>
  );
};

export default MotionToggle;
