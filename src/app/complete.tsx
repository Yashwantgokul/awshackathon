import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Sparkles } from '@/components/common/brand';
import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Sticker } from '@/components/common/sticker';
import { Txt } from '@/components/common/txt';
import { AchievementBadge } from '@/components/progress/badge';
import { achievements } from '@/data/achievements';
import { progressService } from '@/services';
import { findLessonContext } from '@/services/mock/courseService';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

const headlines: Record<string, string> = {
  'mfc-2-1': 'You created your first folder.',
  'mfc-4-2': 'You made a file using the terminal.',
  'lx-1-2': 'You ran your first Linux command.',
  'lx-2-1': 'You created a file with touch.',
  'org-1-3': 'Your school work has a home now.',
};

export default function CompleteScreen() {
  const { width } = useWindowDimensions();
  const { state } = useAppStore();
  const { completed, xp, level, levelRatio } = useProgress();
  const reward = state.lastReward;
  const pop = useState(() => new Animated.Value(0))[0];
  const rise = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (state.settings.reduceMotion) {
      pop.setValue(1);
      rise.setValue(1);
      return;
    }
    // Run together: a spring's long settle tail would otherwise delay the details.
    Animated.parallel([
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
      Animated.timing(rise, {
        toValue: 1,
        duration: 450,
        delay: 250,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [pop, rise, state.settings.reduceMotion]);

  if (!reward) return <Redirect href="/home" />;

  const ctx = findLessonContext(reward.lessonId);
  const next = ctx ? progressService.nextLesson(ctx.course, completed) : null;
  const unlocked = achievements.filter((a) => reward.newAchievements.includes(a.id));
  const fade = { opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] };

  return (
    <Screen
      background={colors.violet}
      statusBar="light"
      footer={
        <>
          {next && ctx ? (
            <Button
              label="Continue to next lesson"
              iconRight="arrowRight"
              variant="light"
              onPress={() => router.replace({ pathname: '/lesson/[id]', params: { id: next.id } })}
            />
          ) : (
            <Button label="See my progress" iconRight="arrowRight" variant="light" onPress={() => router.replace('/progress')} />
          )}
          <Button label="Back to dashboard" variant="primary" onPress={() => router.replace('/home')} />
        </>
      }>
      <Sparkles width={width} height={420} />
      <View style={styles.body}>
        <Animated.View style={[styles.medal, { transform: [{ scale: pop }] }]}>
          <Sticker name="trophy" width={150} rotate={-4} />
          <Sticker name="sparkles" width={58} rotate={-10} style={styles.party} />
        </Animated.View>

        <Animated.View style={[{ alignItems: 'center', gap: 8 }, fade]}>
          <Txt variant="display" color={colors.white} align="center">
            Great work!
          </Txt>
          <Txt variant="body" color="#EFEEFF" align="center" style={{ maxWidth: 300 }}>
            {headlines[reward.lessonId] ?? `You finished "${ctx?.summary.title ?? 'this lesson'}".`}
          </Txt>
        </Animated.View>

        <Animated.View style={[styles.card, fade]}>
          <View style={styles.statRow}>
            <View style={styles.stat}>
              <Icon name="bolt" size={20} color={colors.orange} />
              <Txt variant="stat">+{reward.xp}</Txt>
              <Txt variant="small" color={colors.muted}>
                XP earned
              </Txt>
            </View>
            <View style={styles.sep} />
            <View style={styles.stat}>
              <Icon name={reward.score !== null ? 'target' : 'check'} size={20} color={colors.violetDeep} />
              <Txt variant="stat">{reward.score !== null ? `${reward.score}%` : '100%'}</Txt>
              <Txt variant="small" color={colors.muted}>
                {reward.score !== null ? 'Quiz score' : 'Completed'}
              </Txt>
            </View>
          </View>
          <View style={{ gap: 6 }}>
            <View style={styles.levelRow}>
              <Txt variant="label">{level.name}</Txt>
              <Txt variant="small" color={colors.muted}>
                {xp} XP{level.next ? ` / ${level.next}` : ''}
              </Txt>
            </View>
            <View style={styles.track}>
              <View style={[styles.fill, { width: `${Math.round(levelRatio * 100)}%` }]} />
            </View>
          </View>
          {reward.levelUp && (
            <View style={styles.levelUp}>
              <Icon name="sparkle" size={18} color={colors.yellow} />
              <Txt variant="label" color={colors.white}>
                Level up! You are now a {reward.levelUp}.
              </Txt>
            </View>
          )}
        </Animated.View>

        {unlocked.map((a) => (
          <Animated.View key={a.id} style={[styles.unlock, fade]}>
            <AchievementBadge achievement={a} earned size={56} />
            <View style={{ flex: 1 }}>
              <Txt variant="kicker" color={colors.orange}>
                BADGE UNLOCKED
              </Txt>
              <Txt variant="title" color={colors.white}>
                {a.title}
              </Txt>
              <Txt variant="small" color={colors.subtle}>
                {a.description}
              </Txt>
            </View>
          </Animated.View>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', paddingHorizontal: space.gutter, paddingTop: space.xxl, gap: space.xl },
  medal: { alignItems: 'center', justifyContent: 'center' },
  party: { position: 'absolute', left: -34, top: 6 },
  card: { alignSelf: 'stretch', backgroundColor: colors.white, borderRadius: radii.xl, padding: space.xl, gap: space.lg },
  statRow: { flexDirection: 'row', alignItems: 'center' },
  stat: { flex: 1, alignItems: 'center', gap: 2 },
  sep: { width: 1, height: 64, backgroundColor: colors.surfaceAlt },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between' },
  track: { height: 8, borderRadius: 4, backgroundColor: colors.surface, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.orange },
  levelUp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: radii.md,
    backgroundColor: colors.charcoal,
  },
  unlock: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.charcoal,
  },
});
