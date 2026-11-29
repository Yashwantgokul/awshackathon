import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Logo, Sparkles } from '@/components/common/brand';
import { Button } from '@/components/common/button';
import { Icon, type IconName } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { Byte, type ByteMood, type BytePose } from '@/components/companion/byte';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

type Choice = { id: string; label: string; icon: IconName };
type Step = {
  key: string;
  line: string;
  pose: BytePose;
  mood: ByteMood;
  choices?: Choice[];
  /** Profile field the answer is saved to. */
  saveAs?: 'goal' | 'experience';
  cta?: string;
};

const steps: Step[] = [
  { key: 'hi', line: "Hi! I'm Byte, your guide in Uptime.", pose: 'wave', mood: 'excited', cta: 'Hi, Byte!' },
  {
    key: 'what',
    line: "Here you run real systems, break them and fix them, then climb the leaderboard with other students.",
    pose: 'point',
    mood: 'happy',
    cta: 'Sounds good',
  },
  {
    key: 'goal',
    line: 'What brings you here?',
    pose: 'idle',
    mood: 'thinking',
    saveAs: 'goal',
    choices: [
      { id: 'placement', label: 'Crack placements', icon: 'target' },
      { id: 'compete', label: 'Compete with other students', icon: 'bolt' },
      { id: 'coursework', label: 'Do better in my courses', icon: 'book' },
      { id: 'build', label: 'Build real projects', icon: 'terminal' },
    ],
  },
  {
    key: 'level',
    line: 'Have you used a terminal before?',
    pose: 'idle',
    mood: 'surprised',
    saveAs: 'experience',
    choices: [
      { id: 'never', label: 'Never. What is that?', icon: 'help' },
      { id: 'little', label: 'A little', icon: 'terminal' },
      { id: 'often', label: 'Yes, I use it often', icon: 'bolt' },
    ],
  },
  { key: 'ready', line: "Perfect. Now tell me a bit about you!", pose: 'cheer', mood: 'excited', cta: "Let's go" },
];

/** Byte walks in, says hi and gets to know the student before they start. */
export default function OnboardingScreen() {
  const { width } = useWindowDimensions();
  const { state, actions } = useAppStore();
  const still = state.settings.reduceMotion;
  const [index, setIndex] = useState(0);
  const [arrived, setArrived] = useState(still);
  const [walk] = useState(() => new Animated.Value(still ? 0 : 1));
  const step = steps[index];
  const [typed, setTyped] = useState({ key: step.key, n: still ? step.line.length : 0 });
  const shown = typed.key === step.key ? typed.n : 0;
  const talking = arrived && shown < step.line.length;
  const size = Math.min(width * 0.62, 260);

  // Byte walks in from the right edge before saying anything.
  useEffect(() => {
    if (still) return;
    Animated.timing(walk, { toValue: 0, duration: 1700, easing: Easing.out(Easing.quad), useNativeDriver: true }).start(() =>
      setArrived(true),
    );
  }, [walk, still]);

  // Typewriter for Byte's line.
  useEffect(() => {
    if (!arrived || shown >= step.line.length) return;
    const t = setTimeout(() => setTyped({ key: step.key, n: Math.min(step.line.length, shown + 2) }), shown === 0 ? 250 : 28);
    return () => clearTimeout(t);
  }, [arrived, shown, step]);

  const next = () => {
    if (index < steps.length - 1) setIndex(index + 1);
    else router.push('/onboarding/profile');
  };
  const answer = (choice: Choice) => {
    if (step.saveAs) actions.updateProfile({ [step.saveAs]: choice.id });
    next();
  };

  const pose: BytePose = arrived ? step.pose : 'walk';
  const translateX = walk.interpolate({ inputRange: [0, 1], outputRange: [0, width * 0.9] });

  return (
    <Screen
      background={colors.violet}
      statusBar="light"
      scroll={false}
      footer={
        arrived && step.cta ? <Button label={step.cta} variant="light" iconRight="arrowRight" onPress={next} /> : undefined
      }>
      <View pointerEvents="none" style={styles.sparkles}>
        <Sparkles width={width} height={420} />
      </View>
      <View style={styles.top}>
        <View style={styles.brand}>
          <Logo size={30} />
          <Txt variant="title" color={colors.white}>
            Uptime
          </Txt>
        </View>
        <View style={styles.dots} accessibilityLabel={`Step ${index + 1} of ${steps.length}`}>
          {steps.map((s, i) => (
            <View key={s.key} style={[styles.dot, i <= index && styles.dotOn]} />
          ))}
        </View>
        {index < 2 && (
          <Pressable accessibilityRole="button" onPress={() => router.push('/onboarding/profile')} hitSlop={10}>
            <Txt variant="label" color="#E6E4FF">
              Skip
            </Txt>
          </Pressable>
        )}
      </View>

      <View style={styles.stage}>
        <Pressable
          accessibilityRole="text"
          accessibilityLabel={step.line}
          onPress={() => setTyped({ key: step.key, n: step.line.length })}
          style={[styles.bubble, !arrived && { opacity: 0 }]}>
          <Txt variant="h3" style={{ fontSize: 20, lineHeight: 27 }}>
            {step.line.slice(0, shown)}
            <Txt variant="h3" style={{ fontSize: 20, lineHeight: 27, color: 'transparent' }}>
              {step.line.slice(shown)}
            </Txt>
          </Txt>
          <View style={styles.tail} />
        </Pressable>

        <Animated.View style={{ transform: [{ translateX }] }}>
          <Byte size={size} pose={pose} mood={step.mood} talking={talking} />
        </Animated.View>
      </View>

      {arrived && step.choices && (
        <View style={styles.choices}>
          {step.choices.map((c) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              onPress={() => answer(c)}
              style={({ pressed }) => [styles.choice, pressed && { transform: [{ scale: 0.98 }] }]}>
              <View style={styles.choiceIcon}>
                <Icon name={c.icon} size={18} color={colors.violetDeep} />
              </View>
              <Txt variant="title" style={{ flex: 1 }}>
                {c.label}
              </Txt>
              <Icon name="chevronRight" size={16} color={colors.muted} />
            </Pressable>
          ))}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  sparkles: { position: 'absolute', top: 70, left: 0 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    paddingHorizontal: space.gutter,
    paddingTop: space.md,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dots: { flex: 1, flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.35)' },
  dotOn: { width: 20, backgroundColor: colors.white },
  stage: { flex: 1, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: space.md, overflow: 'hidden' },
  bubble: {
    marginHorizontal: space.gutter,
    marginBottom: space.md,
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderRadius: radii.xl,
    backgroundColor: colors.white,
    alignSelf: 'stretch',
  },
  tail: {
    position: 'absolute',
    bottom: -8,
    alignSelf: 'center',
    left: '50%',
    marginLeft: -9,
    width: 18,
    height: 18,
    backgroundColor: colors.white,
    transform: [{ rotate: '45deg' }],
  },
  choices: { paddingHorizontal: space.gutter, paddingBottom: space.lg, gap: 8 },
  choice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.white,
  },
  choiceIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: colors.lilacSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
