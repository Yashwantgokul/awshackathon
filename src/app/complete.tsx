import { Redirect, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Sparkles } from '@/components/common/brand';
import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import type { RankName } from '@/components/game/art';
import { Screen } from '@/components/common/screen';
import { Sticker } from '@/components/common/sticker';
import { Txt } from '@/components/common/txt';
import { ChapterBadge, Coin, CourseBadge, RankCrest, StatIcon } from '@/components/game/game-icon';
import { CountUp, PixelConfetti, ShineRays, SpinningCoin } from '@/components/game/rewards';
import { AchievementBadge } from '@/components/progress/badge';
import { achievements } from '@/data/achievements';
import { progressService } from '@/services';
import { findLessonContext } from '@/services/mock/courseService';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import { certificateFor } from '@/utils/certificate';

const headlines: Record<string, string> = {
  'mfc-2-1': 'You created your first folder.',
  'mfc-4-2': 'You made a file using the terminal.',
  'lx-1-2': 'You ran your first Linux command.',
  'lx-2-1': 'You created a file with touch.',
  'lx-2-3': 'You built a real project folder.',
  'lx-3-3': 'You built a folder tree from the terminal.',
};

/** Reward screen: trophy, XP and coin count-ups, streak, chapter badge and level bar. */
export default function CompleteScreen() {
  const { width } = useWindowDimensions();
  const { state } = useAppStore();
  const { completed, xp, coins, streak, level, levelRatio } = useProgress();
  const reward = state.lastReward;
  const [pop] = useState(() => new Animated.Value(0));
  const [rise] = useState(() => new Animated.Value(0));
  const [fill] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (state.settings.reduceMotion) {
      pop.setValue(1);
      rise.setValue(1);
      fill.setValue(1);
      return;
    }
    // Run together: a spring's long settle tail would otherwise delay the details.
    Animated.parallel([
      Animated.spring(pop, { toValue: 1, friction: 5, tension: 80, useNativeDriver: true }),
      Animated.timing(rise, { toValue: 1, duration: 450, delay: 250, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.timing(fill, { toValue: 1, duration: 1100, delay: 500, easing: Easing.out(Easing.cubic), useNativeDriver: false }),
    ]).start();
  }, [pop, rise, fill, state.settings.reduceMotion]);

  if (!reward) return <Redirect href="/home" />;

  const ctx = findLessonContext(reward.lessonId);
  const next = ctx ? progressService.nextLesson(ctx.course, completed) : null;
  const unlocked = achievements.filter((a) => reward.newAchievements.includes(a.id));
  const chapter = reward.moduleBadge ? ctx?.course.modules.find((m) => m.id === reward.moduleBadge) : undefined;
  const finishedCourse = reward.courseBadge && ctx?.course.id === reward.courseBadge ? ctx.course : undefined;
  // Null after a failed quiz, so no certificate is offered.
  const certificate = certificateFor('lesson', reward.lessonId, state);
  const courseCertificate = finishedCourse ? certificateFor('course', finishedCourse.id, state) : null;
  const fade = { opacity: rise, transform: [{ translateY: rise.interpolate({ inputRange: [0, 1], outputRange: [16, 0] }) }] };

  // Level bar grows from where the student was to where they are now.
  const span = level.next ? level.next - level.min : 1;
  const startRatio = reward.levelUp ? 0 : Math.max(0, (xp - reward.xp - level.min) / span);
  const barWidth = fill.interpolate({
    inputRange: [0, 1],
    outputRange: [`${Math.round(startRatio * 100)}%`, `${Math.round(levelRatio * 100)}%`],
  });

  return (
    <View style={{ flex: 1 }}>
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
            <Sticker name="trophy" width={140} rotate={-4} />
            <Sticker name="sparkles" width={54} rotate={-10} style={styles.sparkle} />
          </Animated.View>

          <Animated.View style={[{ alignItems: 'center', gap: 6 }, fade]}>
            <Txt variant="display" color={colors.white} align="center">
              {reward.score === 100 ? 'Flawless!' : 'Great work!'}
            </Txt>
            <Txt variant="body" color="#EFEEFF" align="center" style={{ maxWidth: 300 }}>
              {headlines[reward.lessonId] ?? `You finished "${ctx?.summary.title ?? 'this lesson'}".`}
            </Txt>
          </Animated.View>

          <Animated.View style={[styles.loot, fade]}>
            <View style={[styles.lootTile, { backgroundColor: colors.yellowSoft }]}>
              <View style={styles.lootIcon}>
                <StatIcon name="xp" size={26} />
              </View>
              <CountUp to={reward.xp} prefix="+" delay={350} style={{ fontSize: 26, lineHeight: 30 }} />
              <Txt variant="small" color={colors.muted}>
                {reward.boosted ? '2× XP boost!' : 'XP'}
              </Txt>
            </View>
            <View style={[styles.lootTile, { backgroundColor: colors.peach }]}>
              <View style={styles.lootIcon}>
                <SpinningCoin size={26} />
              </View>
              <CountUp to={reward.coins} prefix="+" delay={500} style={{ fontSize: 26, lineHeight: 30 }} />
              <Txt variant="small" color={colors.muted}>
                coins
              </Txt>
            </View>
            <View style={[styles.lootTile, { backgroundColor: reward.streakUp ? '#FFE1D6' : colors.surface }]}>
              <View style={styles.lootIcon}>
                <StatIcon name="streak" size={26} />
              </View>
              <CountUp
                from={reward.streakUp ? streak - 1 : streak}
                to={streak}
                delay={700}
                style={{ fontSize: 26, lineHeight: 30 }}
              />
              <Txt variant="small" color={colors.muted}>
                {reward.streakUp ? 'streak up!' : 'day streak'}
              </Txt>
            </View>
          </Animated.View>

          {reward.score !== null && (
            <Animated.View style={[styles.score, fade]}>
              <Icon name="target" size={18} color={colors.violetDeep} />
              <Txt variant="label">Quiz score</Txt>
              <Txt variant="h3" style={{ marginLeft: 'auto' }}>
                {reward.score}%
              </Txt>
            </Animated.View>
          )}

          {(certificate || courseCertificate) && (
            <Animated.View style={[styles.certificates, fade]}>
              {certificate && (
                <Button label="Get your certificate" icon="file" variant="light" onPress={() => router.push({ pathname: '/certificate', params: { lesson: certificate.id } })} />
              )}
              {courseCertificate && (
                <Button label="Get your course certificate" icon="file" variant="accent" onPress={() => router.push({ pathname: '/certificate', params: { course: courseCertificate.id } })} />
              )}
            </Animated.View>
          )}

          <Animated.View style={[styles.level, fade]}>
            <View style={styles.levelRow}>
              <Txt variant="label" color={colors.white}>
                {level.name} · Level {level.index}
              </Txt>
              <Txt variant="small" color={colors.subtle}>
                {xp}
                {level.next ? ` / ${level.next} XP` : ' XP'}
              </Txt>
            </View>
            <View style={styles.track}>
              <Animated.View style={[styles.fill, { width: barWidth }]} />
            </View>
            {reward.levelUp && (
              <View style={styles.levelUp}>
                <StatIcon name="xp" size={20} />
                <Txt variant="label" color={colors.yellow}>
                  Level up! You are now a {reward.levelUp}.
                </Txt>
              </View>
            )}
            <View style={styles.wallet}>
              <Coin size={18} />
              <Txt variant="small" color={colors.subtle}>
                Wallet: {coins} coins
              </Txt>
            </View>
          </Animated.View>

          {reward.rankUp && (
            <Animated.View style={[styles.reveal, styles.rankUp, fade]}>
              <View style={styles.revealArt}>
                <ShineRays size={150} color="#FFFFFF" />
                <RankCrest rank={reward.rankUp as RankName} size={96} />
              </View>
              <Txt variant="kicker" color={colors.yellow}>
                RANK UP
              </Txt>
              <Txt variant="h2" color={colors.white}>
                You reached {reward.rankUp}!
              </Txt>
            </Animated.View>
          )}

          {finishedCourse && (
            <Animated.View style={[styles.reveal, { backgroundColor: colors.yellowSoft }, fade]}>
              <View style={styles.revealArt}>
                <ShineRays size={150} />
                <CourseBadge art={finishedCourse.badge.art} size={92} />
              </View>
              <Txt variant="kicker" color="#8A6A12">
                COURSE BADGE EARNED
              </Txt>
              <Txt variant="h2">{finishedCourse.badge.name}</Txt>
              <Txt variant="small" color={colors.muted}>
                You finished every lesson in {finishedCourse.title}.
              </Txt>
            </Animated.View>
          )}

          {chapter && (
            <Animated.View style={[styles.reveal, fade]}>
              <View style={styles.revealArt}>
                <ShineRays size={140} />
                <ChapterBadge art={chapter.badge.art} size={84} />
              </View>
              <Txt variant="kicker" color={colors.orangeDeep}>
                CHAPTER BADGE EARNED
              </Txt>
              <Txt variant="h2">{chapter.badge.name}</Txt>
              <Txt variant="small" color={colors.muted}>
                Finished {chapter.title}
              </Txt>
            </Animated.View>
          )}

          {unlocked.map((a) => (
            <Animated.View key={a.id} style={[styles.unlock, fade]}>
              <AchievementBadge achievement={a} earned size={56} />
              <View style={{ flex: 1 }}>
                <Txt variant="kicker" color={colors.orange}>
                  ACHIEVEMENT UNLOCKED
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
      <PixelConfetti />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { alignItems: 'center', paddingHorizontal: space.gutter, paddingTop: space.xl, gap: space.lg },
  medal: { alignItems: 'center', justifyContent: 'center' },
  sparkle: { position: 'absolute', left: -34, top: 6 },
  loot: { alignSelf: 'stretch', flexDirection: 'row', gap: 8 },
  lootTile: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: radii.lg, gap: 2 },
  lootIcon: { height: 30, justifyContent: 'center', marginBottom: 2 },
  score: {
    alignSelf: 'stretch',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.white,
  },
  certificates: { alignSelf: 'stretch', gap: 8 },
  level: { alignSelf: 'stretch', backgroundColor: colors.charcoal, borderRadius: radii.xl, padding: space.lg, gap: 10 },
  levelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  track: { height: 10, borderRadius: 5, backgroundColor: colors.slate, overflow: 'hidden' },
  fill: { height: 10, borderRadius: 5, backgroundColor: colors.orange },
  levelUp: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  wallet: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  reveal: {
    alignSelf: 'stretch',
    alignItems: 'center',
    gap: 4,
    paddingBottom: 18,
    borderRadius: radii.xl,
    backgroundColor: colors.white,
    overflow: 'hidden',
  },
  rankUp: { backgroundColor: colors.charcoal },
  revealArt: { width: 150, height: 130, alignItems: 'center', justifyContent: 'center' },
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
