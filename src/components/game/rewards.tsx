import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View, type StyleProp, type TextStyle } from 'react-native';

import Svg, { Path } from 'react-native-svg';

import { Txt, type TxtVariant } from '@/components/common/txt';
import { useAppStore } from '@/state/app-store';
import { colors } from '@/theme/tokens';

import { Coin } from './game-icon';

/** Number that ticks up from `from` to `to`, like an arcade score. */
export function CountUp({
  from = 0,
  to,
  prefix = '',
  duration = 900,
  delay = 0,
  variant = 'stat',
  color,
  style,
}: {
  from?: number;
  to: number;
  prefix?: string;
  duration?: number;
  delay?: number;
  variant?: TxtVariant;
  color?: string;
  style?: StyleProp<TextStyle>;
}) {
  const { state } = useAppStore();
  const instant = state.settings.reduceMotion;
  const [value, setValue] = useState(instant ? to : from);

  useEffect(() => {
    if (instant) return;
    let frame = 0;
    let start = 0;
    const timer = setTimeout(() => {
      const tick = (t: number) => {
        if (!start) start = t;
        const p = Math.min(1, (t - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        setValue(Math.round(from + (to - from) * eased));
        if (p < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }, delay);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [from, to, duration, delay, instant]);

  return (
    <Txt variant={variant} color={color} style={style}>
      {prefix}
      {instant ? to : value}
    </Txt>
  );
}

/** Gold coin that spins on its vertical axis. */
export function SpinningCoin({ size = 28 }: { size?: number }) {
  const { state } = useAppStore();
  const [spin] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (state.settings.reduceMotion) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(spin, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.delay(900),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [spin, state.settings.reduceMotion]);
  const scaleX = spin.interpolate({ inputRange: [0, 0.25, 0.5, 0.75, 1], outputRange: [1, 0.1, 1, 0.1, 1] });
  return (
    <Animated.View style={{ transform: [{ scaleX }] }}>
      <Coin size={size} />
    </Animated.View>
  );
}

const CONFETTI = [colors.orange, colors.lavender, colors.yellow, '#5BC489', colors.alert, colors.white];

/** Falling pixel confetti for big moments. Skipped when Reduce motion is on. */
export function PixelConfetti({ count = 22 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const { state } = useAppStore();
  const [pieces] = useState(() =>
    Array.from({ length: count }, (_, i) => ({
      x: Math.random() * width,
      size: 6 + Math.round(Math.random() * 5),
      color: CONFETTI[i % CONFETTI.length],
      delay: Math.random() * 500,
      drift: (Math.random() - 0.5) * 80,
      fall: new Animated.Value(0),
    })),
  );

  useEffect(() => {
    if (state.settings.reduceMotion) return;
    const anims = pieces.map((p) =>
      Animated.timing(p.fall, {
        toValue: 1,
        duration: 1800 + Math.random() * 900,
        delay: p.delay,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
    );
    Animated.parallel(anims).start();
  }, [pieces, state.settings.reduceMotion]);

  if (state.settings.reduceMotion) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {pieces.map((p, i) => (
        <Animated.View
          key={i}
          style={{
            position: 'absolute',
            left: p.x,
            top: -20,
            width: p.size,
            height: p.size,
            backgroundColor: p.color,
            opacity: p.fall.interpolate({ inputRange: [0, 0.85, 1], outputRange: [1, 1, 0] }),
            transform: [
              { translateY: p.fall.interpolate({ inputRange: [0, 1], outputRange: [0, height * 0.9] }) },
              { translateX: p.fall.interpolate({ inputRange: [0, 1], outputRange: [0, p.drift] }) },
              { rotate: p.fall.interpolate({ inputRange: [0, 1], outputRange: ['0deg', `${i % 2 ? 1 : -1}80deg`] }) },
            ],
          }}
        />
      ))}
    </View>
  );
}

/** Slowly turning light rays to sit behind a freshly earned badge. */
export function ShineRays({ size, color = '#FFE9A8' }: { size: number; color?: string }) {
  const { state } = useAppStore();
  const [turn] = useState(() => new Animated.Value(0));
  useEffect(() => {
    if (state.settings.reduceMotion) return;
    const loop = Animated.loop(
      Animated.timing(turn, { toValue: 1, duration: 9000, easing: Easing.linear, useNativeDriver: true }),
    );
    loop.start();
    return () => loop.stop();
  }, [turn, state.settings.reduceMotion]);
  const rotate = turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const rays = Array.from({ length: 12 }, (_, i) => i * 30);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', width: size, height: size, transform: [{ rotate }] }}>
      <Svg width={size} height={size} viewBox="-50 -50 100 100">
        {rays.map((deg) => (
          <Path key={deg} d="M0 0 L-5 -50 L5 -50 Z" fill={color} opacity={0.55} transform={`rotate(${deg})`} />
        ))}
      </Svg>
    </Animated.View>
  );
}
