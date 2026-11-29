import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { goBack } from '@/components/common/header';
import { Icon, type IconName } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { Byte, type ByteMood, type BytePose } from '@/components/companion/byte';
import { colors, radii, space } from '@/theme/tokens';

type Point = { icon: IconName; text: string };
type Step = { title: string; line: string; pose: BytePose; mood: ByteMood; points: Point[]; tint: string };

/**
 * A short tour of every part of the app, in the order a new student meets them. Shown once after
 * onboarding and any time from Me or Settings. Each step has one idea and at most three points.
 */
const steps: Step[] = [
  {
    title: 'Welcome to Uptime',
    line: "I'm Byte. Here is a 1 minute tour of everything.",
    pose: 'wave',
    mood: 'excited',
    tint: colors.lilacSoft,
    points: [
      { icon: 'book', text: 'Short lessons teach you one idea at a time.' },
      { icon: 'target', text: 'A question after each idea makes it stick.' },
      { icon: 'terminal', text: 'Labs let you run real systems and fix them.' },
    ],
  },
  {
    title: 'Home: what next?',
    line: 'Home always shows the next best step.',
    pose: 'point',
    mood: 'happy',
    tint: colors.peach,
    points: [
      { icon: 'play', text: 'The big purple card continues where you stopped.' },
      { icon: 'flame', text: 'Your streak and week are at the top.' },
      { icon: 'settings', text: 'Settings is the gear at the top right.' },
    ],
  },
  {
    title: 'Learn: courses',
    line: 'Pick a course. Lessons unlock in order.',
    pose: 'idle',
    mood: 'thinking',
    tint: colors.greenSoft,
    points: [
      { icon: 'book', text: 'Read a short section, then answer a quick question.' },
      { icon: 'check', text: 'Finish every lesson in a module to earn its badge.' },
      { icon: 'lock', text: 'A lock just means finish the lesson before it first.' },
    ],
  },
  {
    title: 'Labs: do it for real',
    line: 'This is where the learning turns into skill.',
    pose: 'cheer',
    mood: 'excited',
    tint: colors.lilacSoft,
    points: [
      { icon: 'layers', text: 'System Design Lab: run a real site, break it, fix it.' },
      { icon: 'target', text: 'RCA Arena: find the cause of an outage.' },
      { icon: 'code', text: 'DSA Quest and Key Hunt: code and Linux challenges.' },
    ],
  },
  {
    title: 'XP and levels',
    line: 'XP is how Uptime measures your effort.',
    pose: 'point',
    mood: 'happy',
    tint: colors.yellowSoft,
    points: [
      { icon: 'bolt', text: 'Lessons give 30 XP, quizzes 40, labs 50.' },
      { icon: 'chart', text: 'More XP raises your level and your rank.' },
      { icon: 'trophy', text: 'See it all on Me, under Progress.' },
    ],
  },
  {
    title: 'Coins and the shop',
    line: 'Coins are the reward for showing up.',
    pose: 'wave',
    mood: 'happy',
    tint: colors.peach,
    points: [
      { icon: 'star', text: 'Finish your daily quests to earn coins.' },
      { icon: 'flame', text: 'Spend them on a streak freeze or double XP.' },
      { icon: 'user', text: 'Open the shop from Me, or from your quests.' },
    ],
  },
  {
    title: 'Badges and streaks',
    line: 'Little wins add up. Keep the chain going.',
    pose: 'cheer',
    mood: 'excited',
    tint: colors.greenSoft,
    points: [
      { icon: 'trophy', text: 'Badges: one per module, a golden one per course.' },
      { icon: 'sparkle', text: 'Achievements reward milestones, like a first lab.' },
      { icon: 'flame', text: 'Learn each day for a streak. A freeze saves it.' },
    ],
  },
  {
    title: 'Me: your space',
    line: 'Everything about you lives on the Me tab.',
    pose: 'idle',
    mood: 'happy',
    tint: colors.lilacSoft,
    points: [
      { icon: 'user', text: 'Edit your name, college and avatar.' },
      { icon: 'file', text: 'Download certificates for finished lessons.' },
      { icon: 'externalLink', text: 'Share a profile card with friends.' },
    ],
  },
];

export default function GuideScreen() {
  const { first } = useLocalSearchParams<{ first?: string }>();
  const [index, setIndex] = useState(0);
  const step = steps[index];
  const last = index === steps.length - 1;

  const finish = () => {
    if (first) router.replace('/home');
    else goBack('/profile');
  };

  return (
    <Screen
      scroll={false}
      footer={
        <View style={styles.footer}>
          {index > 0 && <Button label="Back" variant="secondary" onPress={() => setIndex(index - 1)} style={{ flex: 1 }} />}
          <Button label={last ? (first ? 'Start learning' : 'Done') : 'Next'} iconRight={last ? undefined : 'arrowRight'} onPress={last ? finish : () => setIndex(index + 1)} style={{ flex: 2 }} />
        </View>
      }>
      <View style={styles.top}>
        <View style={styles.dots} accessibilityLabel={`Step ${index + 1} of ${steps.length}`}>
          {steps.map((s, i) => (
            <View key={s.title} style={[styles.dot, i <= index && styles.dotOn]} />
          ))}
        </View>
        {!last && (
          <Pressable accessibilityRole="button" onPress={finish} hitSlop={12} style={styles.skip}>
            <Txt variant="label" color={colors.muted}>
              Skip
            </Txt>
          </Pressable>
        )}
      </View>

      <View style={styles.body}>
        <View style={[styles.stage, { backgroundColor: step.tint }]}>
          <Byte size={150} pose={step.pose} mood={step.mood} />
        </View>
        <View style={{ gap: 6 }}>
          <Txt variant="h1">{step.title}</Txt>
          <Txt variant="body" color={colors.muted}>
            {step.line}
          </Txt>
        </View>
        <View style={{ gap: 10 }}>
          {step.points.map((p) => (
            <View key={p.text} style={styles.point}>
              <View style={[styles.bubble, { backgroundColor: step.tint }]}>
                <Icon name={p.icon} size={18} color={colors.ink} strokeWidth={2.1} />
              </View>
              <Txt variant="body" style={{ flex: 1 }}>
                {p.text}
              </Txt>
            </View>
          ))}
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.gutter, paddingTop: space.md },
  dots: { flex: 1, flexDirection: 'row', gap: 5 },
  dot: { flex: 1, height: 5, borderRadius: 3, backgroundColor: colors.surfaceAlt },
  dotOn: { backgroundColor: colors.violet },
  skip: { minHeight: 44, minWidth: 44, alignItems: 'center', justifyContent: 'center' },
  body: { flex: 1, paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.xl },
  stage: { height: 190, borderRadius: radii.xxl, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  point: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  bubble: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', gap: 10 },
});
