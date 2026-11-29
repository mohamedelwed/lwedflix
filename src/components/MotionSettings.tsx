'use client';

import React, { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { useAnimationsOff } from '@/lib/motionPreference';

/**
 * Framer Motion follows the animations button too: with animations off,
 * its components jump to their end state (CSS animations are stopped by
 * globals.css, html.motion-off). Otherwise it follows the system setting.
 */
const MotionSettings = ({ children }: { children: React.ReactNode }) => {
  const off = useAnimationsOff();
  // The <head> script sets it before paint; this keeps it set after React
  // takes over <html>.
  useEffect(() => {
    document.documentElement.classList.toggle('motion-off', off);
  }, [off]);
  return <MotionConfig reducedMotion={off ? 'always' : 'user'}>{children}</MotionConfig>;
};

export default MotionSettings;
