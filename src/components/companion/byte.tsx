import { useEffect, useMemo, useState } from 'react';
import { Animated, Easing, Image, View, type ImageSourcePropType } from 'react-native';

import { useAppStore } from '@/state/app-store';

/**
 * Byte, the Uptime learning buddy, hand-animated with React Native's Animated
 * API (native driver), so it runs the same in Expo Go on Android, iOS and web.
 *
 * Byte is a paper puppet: separate PNG parts from assets/byte/parts, placed in
 * the 1254-unit space of the master drawing (assets/byte/source/byte-1-master.png)
 * and scaled to `size`. Limbs swing around shoulder and hip pivots; the upper
 * body squashes and stretches around its base.
 */
export type BytePose = 'idle' | 'walk' | 'wave' | 'cheer' | 'point';
export type ByteMood = 'happy' | 'thinking' | 'surprised' | 'excited';

const UNIT = 1254;
const art = {
  body: require('../../../assets/byte/parts/body.png'),
  band: require('../../../assets/byte/parts/band.png'),
  cupL: require('../../../assets/byte/parts/cup-left.png'),
  cupR: require('../../../assets/byte/parts/cup-right.png'),
  armL: require('../../../assets/byte/parts/arm-left.png'),
  armR: require('../../../assets/byte/parts/arm-right.png'),
  legL: require('../../../assets/byte/parts/leg-left.png'),
  legR: require('../../../assets/byte/parts/leg-right.png'),
  shoeL: require('../../../assets/byte/parts/shoe-left.png'),
  shoeR: require('../../../assets/byte/parts/shoe-right.png'),
  blush: require('../../../assets/byte/parts/blush.png'),
  'eyes-open': require('../../../assets/byte/parts/eyes-open.png'),
  'eyes-blink': require('../../../assets/byte/parts/eyes-blink.png'),
  'eyes-happy': require('../../../assets/byte/parts/eyes-happy.png'),
  'eyes-wide': require('../../../assets/byte/parts/eyes-wide.png'),
  'eyes-think': require('../../../assets/byte/parts/eyes-think.png'),
  'brows-raised': require('../../../assets/byte/parts/brows-raised.png'),
  'brows-think': require('../../../assets/byte/parts/brows-think.png'),
  'mouth-small': require('../../../assets/byte/parts/mouth-small.png'),
  'mouth-medium': require('../../../assets/byte/parts/mouth-medium.png'),
  'mouth-big': require('../../../assets/byte/parts/mouth-big.png'),
  'mouth-smile': require('../../../assets/byte/parts/mouth-smile.png'),
  'mouth-o': require('../../../assets/byte/parts/mouth-o.png'),
  'mouth-flat': require('../../../assets/byte/parts/mouth-flat.png'),
} satisfies Record<string, ImageSourcePropType>;
type ArtKey = keyof typeof art;

/** Centre x, y and size of each face piece, in master units. */
const face: Record<string, [number, number, number, number]> = {
  'eyes-open': [636, 525, 260, 149],
  'eyes-blink': [636, 536, 307, 74],
  'eyes-happy': [636, 528, 304, 84],
  'eyes-wide': [636, 522, 271, 150],
  'eyes-think': [636, 536, 334, 83],
  'brows-raised': [636, 424, 237, 58],
  'brows-think': [636, 428, 239, 84],
  'mouth-small': [639, 618, 100, 71],
  'mouth-medium': [639, 612, 145, 103],
  'mouth-big': [639, 612, 188, 128],
  'mouth-smile': [639, 608, 138, 64],
  'mouth-o': [639, 614, 85, 99],
  'mouth-flat': [639, 612, 147, 28],
};

const moodFace: Record<ByteMood, { eyes: ArtKey; brows?: ArtKey; mouth: ArtKey }> = {
  happy: { eyes: 'eyes-open', mouth: 'mouth-small' },
  thinking: { eyes: 'eyes-think', brows: 'brows-think', mouth: 'mouth-flat' },
  surprised: { eyes: 'eyes-wide', brows: 'brows-raised', mouth: 'mouth-o' },
  excited: { eyes: 'eyes-happy', brows: 'brows-raised', mouth: 'mouth-big' },
};
const TALK: ArtKey[] = ['mouth-medium', 'mouth-small', 'mouth-o', 'mouth-smile', 'mouth-medium', 'mouth-flat'];

/** Samples a smooth curve so Animated interpolation eases instead of moving in straight lines. */
const STEPS = 16;
const input = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
const curve = <T,>(f: (p: number) => T): T[] => input.map(f);
const sin = (cycles = 1, phase = 0) => (p: number) => Math.sin((p * cycles + phase) * Math.PI * 2);

type Motion = {
  ms: number;
  y: (p: number) => number;
  squash: (p: number) => number;
  lean: (p: number) => number;
  armL: (p: number) => number;
  armR: (p: number) => number;
  legL: (p: number) => number;
  legR: (p: number) => number;
};

// Rotations in degrees, y in master units. Positive rotation turns clockwise.
const motions: Record<BytePose, Motion> = {
  idle: {
    ms: 2600,
    y: (p) => -6 - 6 * sin()(p),
    squash: (p) => 0.018 * sin()(p),
    lean: (p) => 1.2 * sin(1, 0.25)(p),
    armL: (p) => 3 * sin(1, 0.1)(p),
    armR: (p) => -3 * sin(1, 0.1)(p),
    legL: () => 0,
    legR: () => 0,
  },
  walk: {
    ms: 760,
    y: (p) => -18 * Math.abs(sin()(p)),
    squash: (p) => 0.03 * Math.abs(sin()(p)) - 0.015,
    lean: (p) => 3 * sin()(p),
    armL: (p) => -24 * sin()(p),
    armR: (p) => -24 * sin()(p),
    legL: (p) => 22 * sin()(p),
    legR: (p) => -22 * sin()(p),
  },
  wave: {
    ms: 1100,
    y: (p) => -6 - 5 * sin(2)(p),
    squash: (p) => 0.012 * sin(2)(p),
    lean: (p) => -3 + 1.5 * sin()(p),
    armL: (p) => 4 + 2 * sin()(p),
    armR: (p) => -142 + 16 * sin(2)(p),
    legL: () => 0,
    legR: () => 0,
  },
  cheer: {
    ms: 1150,
    // Crouch, launch, hang, land, settle.
    y: (p) => (p < 0.16 ? 14 * (p / 0.16) : p < 0.72 ? 14 - 124 * Math.sin(((p - 0.16) / 0.56) * Math.PI) : 10 * Math.sin(((p - 0.72) / 0.28) * Math.PI)),
    squash: (p) => (p < 0.16 ? -0.06 * (p / 0.16) : p < 0.44 ? 0.07 * Math.sin(((p - 0.16) / 0.28) * Math.PI) : p < 0.72 ? 0 : -0.07 * Math.sin(((p - 0.72) / 0.28) * Math.PI)),
    lean: (p) => 2 * sin(2)(p),
    armL: (p) => 150 + 14 * sin(3)(p),
    armR: (p) => -150 - 14 * sin(3)(p),
    legL: (p) => (p > 0.2 && p < 0.7 ? -16 * Math.sin(((p - 0.2) / 0.5) * Math.PI) : 0),
    legR: (p) => (p > 0.2 && p < 0.7 ? 16 * Math.sin(((p - 0.2) / 0.5) * Math.PI) : 0),
  },
  point: {
    ms: 2200,
    y: (p) => -6 - 5 * sin()(p),
    squash: (p) => 0.014 * sin()(p),
    lean: (p) => -2.5 + 1 * sin()(p),
    armL: (p) => 3 * sin()(p),
    armR: (p) => -82 + 5 * sin()(p),
    legL: () => 0,
    legR: () => 0,
  },
};

type Props = { size: number; pose?: BytePose; mood?: ByteMood; talking?: boolean };

export function Byte({ size, pose = 'idle', mood = 'happy', talking = false }: Props) {
  const { state } = useAppStore();
  const still = state.settings.reduceMotion;
  const k = size / UNIT;
  const [t] = useState(() => new Animated.Value(0));
  const [blink, setBlink] = useState(false);
  const [look, setLook] = useState(0);
  const [talkFrame, setTalkFrame] = useState(0);

  // One loop per pose drives every limb, so the motion stays in sync.
  useEffect(() => {
    t.setValue(0);
    if (still) return;
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: motions[pose].ms, easing: Easing.linear, useNativeDriver: true }));
    loop.start();
    return () => loop.stop();
  }, [pose, still, t]);

  // Blinks at random intervals, and the eyes glance around now and then.
  useEffect(() => {
    if (still) return;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      timer = setTimeout(() => {
        setBlink(true);
        setLook(Math.round((Math.random() - 0.5) * 14));
        timer = setTimeout(() => {
          setBlink(false);
          next();
        }, 120);
      }, 2200 + Math.random() * 2600);
    };
    next();
    return () => clearTimeout(timer);
  }, [still]);

  // Mouth shapes cycle while Byte is speaking.
  useEffect(() => {
    if (!talking || still) return;
    const id = setInterval(() => setTalkFrame((f) => (f + 1) % TALK.length), 110);
    return () => clearInterval(id);
  }, [talking, still]);

  const anim = useMemo(() => {
    const m = motions[pose];
    const deg = (f: (p: number) => number) => t.interpolate({ inputRange: input, outputRange: curve<string>((p) => `${f(p)}deg`) });
    return {
      y: t.interpolate({ inputRange: input, outputRange: curve((p) => m.y(p) * k) }),
      sx: t.interpolate({ inputRange: input, outputRange: curve((p) => 1 - m.squash(p) * 0.6) }),
      sy: t.interpolate({ inputRange: input, outputRange: curve((p) => 1 + m.squash(p)) }),
      lean: deg(m.lean),
      armL: deg(m.armL),
      armR: deg(m.armR),
      legL: deg(m.legL),
      legR: deg(m.legR),
    };
  }, [pose, t, k]);

  const f = moodFace[mood];
  const eyes: ArtKey = blink && (f.eyes === 'eyes-open' || f.eyes === 'eyes-wide') ? 'eyes-blink' : f.eyes;
  const mouth: ArtKey = talking && !still ? TALK[talkFrame] : f.mouth;

  // Places a part by its centre in master units, relative to an origin.
  const at = (cx: number, cy: number, w: number, h: number, ox = 0, oy = 0) => ({
    position: 'absolute' as const,
    left: (cx - ox - w / 2) * k,
    top: (cy - oy - h / 2) * k,
    width: w * k,
    height: h * k,
  });
  const pivot = (x: number, y: number) => ({ position: 'absolute' as const, left: x * k, top: y * k, width: 0, height: 0 });
  const part = (key: ArtKey, style: object) => <Image source={art[key]} style={style} resizeMode="stretch" />;

  return (
    <View style={{ width: size, height: size }} accessibilityLabel="Byte, your learning buddy" pointerEvents="none">
      {/* Ground shadow shrinks as Byte rises. */}
      <Animated.View
        style={{
          position: 'absolute',
          left: size * 0.31,
          top: size * 0.885,
          width: size * 0.38,
          height: size * 0.035,
          borderRadius: size,
          backgroundColor: 'rgba(30,30,34,0.16)',
          transform: [{ scaleX: anim.y.interpolate({ inputRange: [-130 * k, 0, 20 * k], outputRange: [0.55, 1, 1.05], extrapolate: 'clamp' }) }],
        }}
      />

      <Animated.View
        style={{ position: 'absolute', width: size, height: size, transform: [{ translateY: anim.y }], transformOrigin: '50% 88%' }}>
        {/* Legs swing from the hips; shoes ride along. */}
        <View style={pivot(490, 740)}>
          <Animated.View style={{ transform: [{ rotate: anim.legL }] }}>
            {part('legL', at(0, 127, 139, 254))}
            {part('shoeL', at(-12, 290, 234, 189))}
          </Animated.View>
        </View>
        <View style={pivot(745, 740)}>
          <Animated.View style={{ transform: [{ rotate: anim.legR }] }}>
            {part('legR', at(0, 128, 141, 256))}
            {part('shoeR', at(17, 290, 241, 191))}
          </Animated.View>
        </View>

        {/* Upper body squashes and stretches around its base and leans with the motion. */}
        <Animated.View
          style={{
            position: 'absolute',
            width: size,
            height: size,
            transformOrigin: '50% 62%',
            transform: [{ rotate: anim.lean }, { scaleX: anim.sx }, { scaleY: anim.sy }],
          }}>
          {part('cupR', at(950, 512, 253, 258))}
          {part('body', at(612, 523, 653, 504))}
          {part('band', at(632, 352, 673, 356))}
          {part('cupL', at(330, 525, 252, 256))}

          <View style={pivot(345, 712)}>
            <Animated.View style={{ transform: [{ rotate: anim.armL }] }}>{part('armL', at(-36, 107, 154, 258))}</Animated.View>
          </View>
          <View style={pivot(902, 712)}>
            <Animated.View style={{ transform: [{ rotate: anim.armR }] }}>{part('armR', at(37, 108, 157, 261))}</Animated.View>
          </View>

          {part('blush', at(636, 598, 321, 74))}
          <View style={{ position: 'absolute', left: look * k, top: 0, width: size, height: size }}>
            {part(eyes, at(...face[eyes]))}
            {f.brows ? part(f.brows, at(...face[f.brows])) : null}
          </View>
          {part(mouth, at(...face[mouth]))}
        </Animated.View>
      </Animated.View>
    </View>
  );
}
