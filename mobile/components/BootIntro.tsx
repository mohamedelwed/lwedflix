import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Logo, { MARK_DOTS } from './Logo';
import { isMetro } from '@/lib/appearance';
import { colors, fonts } from '@/theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

/**
 * The launch animation, over the app while it starts (the native splash is
 * the same black, so it runs on from it). Each design has its own, like the
 * desktop intros (electron/intro/):
 *
 *   Classic  the LWEDFLIX wordmark rises out of a line of light in the
 *            accent colour, then fades away.
 *   Metro    the dot-matrix L lights dot by dot, its accent dot switches on,
 *            the wordmark types in, then the screen swings away on a
 *            turnstile hinge.
 *
 * Tapping skips it; with Reduce Motion on it's a short fade.
 */
export default function BootIntro() {
  const [done, setDone] = useState(false);
  if (done) return null;
  return isMetro ? <MetroIntro onDone={() => setDone(true)} /> : <ClassicIntro onDone={() => setDone(true)} />;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((value) => alive && setReduced(value))
      .catch(() => alive && setReduced(false));
    return () => {
      alive = false;
    };
  }, []);
  return reduced;
}

const native = { useNativeDriver: true } as const;

function ClassicIntro({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  const rise = useRef(new Animated.Value(0)).current;
  const beam = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;
  const sequence = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (reduced === null) return;
    sequence.current = reduced
      ? Animated.sequence([
          Animated.timing(rise, { toValue: 1, duration: 200, ...native }),
          Animated.delay(250),
          Animated.timing(fade, { toValue: 0, duration: 200, ...native }),
        ])
      : Animated.sequence([
          Animated.timing(beam, { toValue: 1, duration: 420, easing: Easing.out(Easing.cubic), ...native }),
          Animated.timing(rise, { toValue: 1, duration: 620, easing: Easing.out(Easing.exp), ...native }),
          Animated.delay(380),
          Animated.parallel([
            Animated.timing(fade, { toValue: 0, duration: 380, easing: Easing.in(Easing.cubic), ...native }),
          ]),
        ]);
    sequence.current.start(({ finished }) => finished && onDone());
    return () => sequence.current?.stop();
  }, [reduced, rise, beam, fade, onDone]);

  const skip = () => {
    sequence.current?.stop();
    Animated.timing(fade, { toValue: 0, duration: 150, ...native }).start(() => onDone());
  };

  return (
    <Animated.View style={[styles.overlay, { opacity: fade }]} onTouchStart={skip}>
      <View style={{ alignItems: 'center' }}>
        <View style={{ overflow: 'hidden', paddingBottom: 2 }}>
          <Animated.View
            style={{
              opacity: rise,
              transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [36, 0] }) }],
            }}
          >
            <Logo height={38} />
          </Animated.View>
        </View>
        <Animated.View
          style={[
            styles.beam,
            { backgroundColor: colors.accent, shadowColor: colors.accent, opacity: beam, transform: [{ scaleX: beam }] },
          ]}
        />
      </View>
    </Animated.View>
  );
}

const WORD = 'lwedflix';

function MetroIntro({ onDone }: { onDone: () => void }) {
  const reduced = useReducedMotion();
  const dots = useRef(MARK_DOTS.map(() => new Animated.Value(0))).current;
  const signal = useRef(new Animated.Value(0)).current;
  const letters = useRef([...WORD].map(() => new Animated.Value(0))).current;
  const swing = useRef(new Animated.Value(0)).current;
  const sequence = useRef<Animated.CompositeAnimation | null>(null);

  useEffect(() => {
    if (reduced === null) return;
    const on = (value: Animated.Value, duration = 90) => Animated.timing(value, { toValue: 1, duration, ...native });
    // SVG props (the dots' opacity) can't run on the native driver.
    const light = (value: Animated.Value, duration = 90) => Animated.timing(value, { toValue: 1, duration, useNativeDriver: false });
    sequence.current = reduced
      ? Animated.sequence([
          Animated.parallel([...[...dots, signal].map((v) => light(v, 200)), ...letters.map((v) => on(v, 200))]),
          Animated.delay(300),
          Animated.timing(swing, { toValue: 1, duration: 200, ...native }),
        ])
      : Animated.sequence([
          Animated.stagger(45, dots.map((v) => light(v))),
          Animated.delay(80),
          Animated.spring(signal, { toValue: 1, friction: 4, tension: 140, useNativeDriver: false }),
          Animated.stagger(55, letters.map((v) => on(v, 120))),
          Animated.delay(420),
          Animated.timing(swing, { toValue: 1, duration: 420, easing: Easing.bezier(0.7, 0, 0.84, 0), ...native }),
        ]);
    sequence.current.start(({ finished }) => finished && onDone());
    return () => sequence.current?.stop();
  }, [reduced, dots, signal, letters, swing, onDone]);

  const skip = () => {
    sequence.current?.stop();
    Animated.timing(swing, { toValue: 1, duration: 200, ...native }).start(() => onDone());
  };

  const H = 64; // the mark's height
  return (
    <View style={styles.overlay} onTouchStart={skip}>
      <Animated.View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: 18,
          opacity: swing.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }),
          // Turnstile: swings away on its left edge (the row's centre sits
          // 120 px right of it, hence the shifts around the rotation).
          transform: [
            { perspective: 900 },
            { translateX: -120 },
            { rotateY: swing.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '80deg'] }) },
            { translateX: 120 },
          ],
        }}
      >
        <Svg width={(H * 60) / 84} height={H} viewBox="0 0 60 84">
          {MARK_DOTS.map(([c, r]) => (
            <Circle key={`off-${c}-${r}`} cx={6 + c * 12} cy={6 + r * 12} r={5.2} fill="#1a1a1a" />
          ))}
          {MARK_DOTS.map(([c, r], i) => (
            <AnimatedCircle key={`${c}-${r}`} cx={6 + c * 12} cy={6 + r * 12} r={5.2} fill="#fff" opacity={dots[i]} />
          ))}
          <Circle cx={54} cy={6} r={5.2} fill="#1a1a1a" />
          <AnimatedCircle cx={54} cy={6} r={5.2} fill={colors.accent} opacity={signal} />
        </Svg>
        <View style={{ flexDirection: 'row', marginBottom: -8 }}>
          {[...WORD].map((ch, i) => (
            <Animated.Text key={i} style={[styles.letter, { opacity: letters[i] }]}>
              {ch}
            </Animated.Text>
          ))}
        </View>
      </Animated.View>
      <Text style={styles.hidden} accessibilityLabel="Lwedflix" />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, zIndex: 100, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' },
  beam: { marginTop: 10, height: 3, width: 220, borderRadius: 2, shadowOpacity: 0.9, shadowRadius: 10, shadowOffset: { width: 0, height: 0 } },
  letter: { color: '#fff', fontFamily: fonts.dots, fontSize: 52, lineHeight: 60 },
  hidden: { position: 'absolute', width: 1, height: 1, opacity: 0 },
});
