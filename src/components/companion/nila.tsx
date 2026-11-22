import { memo, useEffect, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { avatarSvg, type AvatarConfig } from '@/avatar/render';
import { useAppStore } from '@/state/app-store';

/**
 * Nila, the learning companion. She is drawn with the same avatar engine as
 * students, so talking and moods are just different mouth and eye parts.
 */
const base: AvatarConfig = {
  style: 'micah',
  seed: 'nila',
  bg: 'transparent',
  parts: { hair: 'pixie', eyes: 'eyes', eyebrows: 'up', mouth: 'smile', glasses: 'round', facialHair: 'none', earrings: 'stud' },
  colors: { baseColor: 'c98e63', hairColor: '7f7bde', shirtColor: 'f29a5c', glassesColor: '1e1e22', earringColor: 'f4d150' },
};

export type NilaMood = 'happy' | 'thinking' | 'wow' | 'cheer' | 'sad';

const moodParts: Record<NilaMood, Record<string, string>> = {
  happy: { mouth: 'smile', eyes: 'eyes', eyebrows: 'up' },
  thinking: { mouth: 'smirk', eyes: 'round', eyebrows: 'down' },
  wow: { mouth: 'surprised', eyes: 'round', eyebrows: 'up' },
  cheer: { mouth: 'laughing', eyes: 'smiling', eyebrows: 'up' },
  sad: { mouth: 'nervous', eyes: 'eyes', eyebrows: 'down' },
};

// Mouth shapes cycled while she talks, open and closed.
const TALK = ['laughing', 'smile', 'surprised', 'smirk'];

const face = (mood: NilaMood, over: Record<string, string> = {}) =>
  avatarSvg({ ...base, parts: { ...base.parts, ...moodParts[mood], ...over } });

type Props = { size: number; mood?: NilaMood; talking?: boolean; bob?: boolean };

export const Nila = memo(function Nila({ size, mood = 'happy', talking = false, bob = true }: Props) {
  const { state } = useAppStore();
  const still = state.settings.reduceMotion;
  const [frame, setFrame] = useState(0);
  const [blink, setBlink] = useState(false);
  const [lift] = useState(() => new Animated.Value(0));

  // Mouth flaps while talking.
  useEffect(() => {
    if (!talking || still) return;
    const t = setInterval(() => setFrame((f) => (f + 1) % TALK.length), 130);
    return () => clearInterval(t);
  }, [talking, still]);

  // Blink every few seconds.
  useEffect(() => {
    if (still) return;
    let timer: ReturnType<typeof setTimeout>;
    const loop = () => {
      timer = setTimeout(() => {
        setBlink(true);
        timer = setTimeout(() => {
          setBlink(false);
          loop();
        }, 140);
      }, 2400 + Math.random() * 1800);
    };
    loop();
    return () => clearTimeout(timer);
  }, [still]);

  // Gentle idle bob.
  useEffect(() => {
    if (!bob || still) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(lift, { toValue: 1, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(lift, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ]),
    );
    anim.start();
    return () => anim.stop();
  }, [bob, still, lift]);

  const over: Record<string, string> = {};
  if (talking && !still) over.mouth = TALK[frame];
  if (blink) over.eyes = 'smiling';
  const translateY = lift.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.04] });

  return (
    <Animated.View style={{ width: size, height: size, transform: [{ translateY }] }} accessibilityLabel="Nila, your learning buddy">
      <View pointerEvents="none">
        <SvgXml xml={face(mood, over)} width={size} height={size} />
      </View>
    </Animated.View>
  );
});
