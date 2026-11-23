import { memo, useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';

import { useAppStore } from '@/state/app-store';

/**
 * Nimbus, EduCloud's learning buddy: a little cloud from the app logo.
 * Drawn here in SVG, so moods, talking and blinking are just shape swaps.
 */
export type MascotMood = 'happy' | 'thinking' | 'wow' | 'cheer' | 'sad';

const INK = '#1E1E22';
const BODY = '#FFFFFF';
const SHADE = '#DCD9FA';
const BLUSH = '#F7A98A';
const ACCENT = '#7F7BDE';

type FaceProps = { mood: MascotMood; open: boolean; blink: boolean; cursor: boolean };

function Eyes({ mood, blink }: { mood: MascotMood; blink: boolean }) {
  if (blink) {
    return (
      <G stroke={INK} strokeWidth={3} strokeLinecap="round">
        <Path d="M41 60h9" />
        <Path d="M70 60h9" />
      </G>
    );
  }
  if (mood === 'cheer') {
    // Happy crescents: ^ ^
    return (
      <G stroke={INK} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none">
        <Path d="M40 62q5.5-7 11 0" />
        <Path d="M69 62q5.5-7 11 0" />
      </G>
    );
  }
  if (mood === 'thinking') {
    // One eye squints while it works things out.
    return (
      <G>
        <Rect x={41} y={55} width={8} height={11} rx={4} fill={INK} />
        <Path d="M69 61h11" stroke={INK} strokeWidth={3.4} strokeLinecap="round" />
      </G>
    );
  }
  const big = mood === 'wow';
  return (
    <G>
      <Rect x={big ? 39 : 41} y={big ? 52 : 54} width={big ? 12 : 9} height={big ? 14 : 12} rx={big ? 6 : 4.5} fill={INK} />
      <Rect x={big ? 69 : 70} y={big ? 52 : 54} width={big ? 12 : 9} height={big ? 14 : 12} rx={big ? 6 : 4.5} fill={INK} />
      <Circle cx={big ? 47 : 47.5} cy={big ? 56 : 57} r={1.8} fill={BODY} />
      <Circle cx={big ? 77 : 76.5} cy={big ? 56 : 57} r={1.8} fill={BODY} />
      {mood === 'sad' && (
        <G stroke={INK} strokeWidth={2.6} strokeLinecap="round">
          <Path d="M38 50l9 3" />
          <Path d="M82 50l-9 3" />
        </G>
      )}
    </G>
  );
}

function Mouth({ mood, open, cursor }: Omit<FaceProps, 'blink'>) {
  if (open) return <Ellipse cx={60} cy={75} rx={6} ry={5} fill={INK} />;
  if (mood === 'thinking') {
    // A terminal cursor for a mouth: blinks while Nimbus thinks.
    return cursor ? <Rect x={55} y={74} width={11} height={3.6} rx={1.4} fill={ACCENT} /> : null;
  }
  if (mood === 'wow') return <Circle cx={60} cy={75} r={4.5} fill={INK} />;
  if (mood === 'sad') return <Path d="M53 78q7-6 14 0" stroke={INK} strokeWidth={3} strokeLinecap="round" fill="none" />;
  const wide = mood === 'cheer';
  return (
    <Path
      d={wide ? 'M51 71q9 11 18 0z' : 'M53 72q7 7 14 0'}
      stroke={INK}
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={wide ? INK : 'none'}
    />
  );
}

type Props = { size: number; mood?: MascotMood; talking?: boolean; bob?: boolean };

export const Mascot = memo(function Mascot({ size, mood = 'happy', talking = false, bob = true }: Props) {
  const { state } = useAppStore();
  const still = state.settings.reduceMotion;
  const [open, setOpen] = useState(false);
  const [blink, setBlink] = useState(false);
  const [cursor, setCursor] = useState(true);
  const [lift] = useState(() => new Animated.Value(0));
  const [wave] = useState(() => new Animated.Value(0));

  // Mouth opens and closes while talking.
  useEffect(() => {
    if (!talking || still) return;
    const t = setInterval(() => setOpen((o) => !o), 140);
    return () => {
      clearInterval(t);
      setOpen(false);
    };
  }, [talking, still]);

  // Blinking eyes and a blinking cursor mouth.
  useEffect(() => {
    if (still) return;
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      timer = setTimeout(() => {
        setBlink(true);
        timer = setTimeout(() => {
          setBlink(false);
          loop();
        }, 130);
      }, 2200 + Math.random() * 1800);
    };
    loop();
    const c = setInterval(() => setCursor((v) => !v), 520);
    return () => {
      clearTimeout(timer);
      clearInterval(c);
    };
  }, [still]);

  // Floats gently; waves its arms when cheering.
  useEffect(() => {
    if (still) return;
    const anims = [
      bob &&
        Animated.loop(
          Animated.sequence([
            Animated.timing(lift, { toValue: 1, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
            Animated.timing(lift, { toValue: 0, duration: 1200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          ]),
        ),
      mood === 'cheer' &&
        Animated.loop(
          Animated.sequence([
            Animated.timing(wave, { toValue: 1, duration: 260, useNativeDriver: true }),
            Animated.timing(wave, { toValue: 0, duration: 260, useNativeDriver: true }),
          ]),
        ),
    ].filter(Boolean) as Animated.CompositeAnimation[];
    anims.forEach((a) => a.start());
    return () => anims.forEach((a) => a.stop());
  }, [bob, mood, still, lift, wave]);

  const translateY = lift.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.05] });
  const wiggle = wave.interpolate({ inputRange: [0, 1], outputRange: ['-4deg', '4deg'] });
  const cheering = mood === 'cheer';

  return (
    <Animated.View
      style={{ width: size, height: size, transform: [{ translateY }, { rotate: cheering ? wiggle : '0deg' }] }}
      accessibilityLabel="Nimbus, your learning buddy">
      <View pointerEvents="none">
        <Svg width={size} height={size} viewBox="0 0 120 120">
          {/* Shadow on the ground */}
          <Ellipse cx={60} cy={112} rx={30} ry={4} fill={INK} opacity={0.08} />
          {/* Arms */}
          <Path
            d={cheering ? 'M22 70l-12-16' : 'M22 78l-10 6'}
            stroke={INK}
            strokeWidth={4}
            strokeLinecap="round"
          />
          <Path
            d={cheering ? 'M98 70l12-16' : 'M98 78l10 6'}
            stroke={INK}
            strokeWidth={4}
            strokeLinecap="round"
          />
          {/* Cloud body, outlined like the logo */}
          <Path
            d="M30 98a20 20 0 0 1-3-39.8A28 28 0 0 1 60 32a27 27 0 0 1 32 22 22 22 0 0 1 1 44z"
            fill={BODY}
            stroke={INK}
            strokeWidth={3.4}
            strokeLinejoin="round"
          />
          {/* Soft underside shading */}
          <Path d="M32 92h58a16 16 0 0 1-6 5H36a14 14 0 0 1-4-5z" fill={SHADE} />
          {/* Blush */}
          <Ellipse cx={35} cy={73} rx={6} ry={3.6} fill={BLUSH} opacity={0.75} />
          <Ellipse cx={85} cy={73} rx={6} ry={3.6} fill={BLUSH} opacity={0.75} />
          <Eyes mood={mood} blink={blink} />
          <Mouth mood={mood} open={open} cursor={cursor} />
          {/* Sparkle tuft, the logo's accent */}
          <Path d="M60 22l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#F7C94E" stroke={INK} strokeWidth={1.6} strokeLinejoin="round" />
        </Svg>
      </View>
    </Animated.View>
  );
});
