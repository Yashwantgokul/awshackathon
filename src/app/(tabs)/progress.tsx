import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { SectionHeader } from '@/components/common/bits';
import { Icon, type IconName } from '@/components/common/icon';
import { ProgressBar, ProgressRing } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Sticker } from '@/components/common/sticker';
import { Txt } from '@/components/common/txt';
import { AchievementBadge } from '@/components/progress/badge';
import { ByteTip } from '@/components/companion/byte-tip';
import { usePracticePaths } from '@/components/courses/practice-paths';
import { LearningHeatmap } from '@/components/progress/heatmap';
import { DailyQuests } from '@/components/game/quests';
import { ActivityChart } from '@/components/progress/weekly-chart';
import { achievements } from '@/data/achievements';
import { courses } from '@/data/courses';
import { useT } from '@/i18n/strings';
import { progressService } from '@/services';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii, space, tones } from '@/theme/tokens';

const WEEK = 7 * 24 * 60 * 60 * 1000;

export default function ProgressScreen() {
  const t = useT();
  const { state } = useAppStore();
  const { completed, xp, streak, level, levelRatio } = useProgress();
  const [now] = useState(() => Date.now());

  const paths = usePracticePaths();
  const perCourse = courses.map((c) => ({ course: c, ...progressService.courseProgress(c, completed) }));
  const coursesDone =
    perCourse.filter((c) => c.done === c.total).length + paths.filter((p) => p.total > 0 && p.done >= p.total).length;
  const lessonsThisWeek = state.activity.filter(
    (a) => (a.kind === 'lesson' || a.kind === 'quiz') && now - a.at < WEEK,
  ).length;
  const skills = courses.flatMap((c) =>
    c.modules.filter((m) => m.lessons.every((l) => completed.has(l.id))).map((m) => m.title),
  );
  const inProgressSkills = courses.flatMap((c) =>
    c.modules
      .filter((m) => m.lessons.some((l) => completed.has(l.id)) && !m.lessons.every((l) => completed.has(l.id)))
      .map((m) => m.title),
  );

  const tiles: { icon: IconName; label: string; value: string; bg: string; fg: string }[] = [
    { icon: 'bolt', label: 'Total XP', value: String(xp), bg: colors.yellowSoft, fg: '#8A6A12' },
    { icon: 'flame', label: 'Day streak', value: String(streak), bg: colors.peach, fg: colors.orangeDeep },
    { icon: 'check', label: 'Lessons done', value: String(completed.size), bg: colors.greenSoft, fg: colors.green },
    { icon: 'trophy', label: 'Courses done', value: String(coursesDone), bg: colors.lilacSoft, fg: colors.violetDeep },
  ];

  return (
    <Screen withTabBar>
      <View style={styles.page}>
        <View style={styles.titleRow}>
          <Txt variant="display" style={{ fontSize: 32 }}>
            {t('progressTitle')}
          </Txt>
        </View>

        <View style={styles.level}>
          <ProgressRing size={76} ratio={levelRatio} stroke={6} color={colors.lavender} track={colors.slate}>
            <Txt variant="kicker" color={colors.subtle}>
              LEVEL
            </Txt>
            <Txt variant="h2" color={colors.white}>
              {level.index}
            </Txt>
          </ProgressRing>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt variant="h2" color={colors.white}>
              {level.name}
            </Txt>
            <Txt variant="small" color={colors.subtle}>
              {level.next ? `${level.next - xp} XP to next level` : 'Top level reached'}
            </Txt>
            <ProgressBar ratio={levelRatio} color={colors.orange} track={colors.slate} height={6} />
          </View>
          <Sticker name="trophy" width={64} rotate={8} />
        </View>

        <ByteTip />

        <DailyQuests />

        <View style={styles.tiles}>
          {tiles.map((tile) => (
            <View key={tile.label} style={[styles.tile, { backgroundColor: tile.bg }]}>
              <Icon name={tile.icon} size={18} color={tile.fg} strokeWidth={2.2} />
              <Txt variant="stat" style={{ fontSize: 26, lineHeight: 30 }}>
                {tile.value}
              </Txt>
              <Txt variant="small" color={colors.muted}>
                {tile.label}
              </Txt>
            </View>
          ))}
        </View>

        <ActivityChart weekly={state.weeklyMinutes} lessonsThisWeek={lessonsThisWeek} />
        <LearningHeatmap history={state.history} streak={state.streak} />

        <View style={styles.section}>
          <SectionHeader title="Achievements" action="View all" onAction={() => router.push('/achievements')} />
          <Pressable accessibilityRole="button" accessibilityLabel="Open achievements" onPress={() => router.push('/achievements')}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.badges}>
              {achievements.map((a) => (
                <View key={a.id} style={styles.badgeItem}>
                  <AchievementBadge achievement={a} earned={state.unlocked.includes(a.id)} size={64} />
                  <Txt variant="small" align="center" numberOfLines={2} style={{ fontSize: 11.5 }}>
                    {a.title}
                  </Txt>
                </View>
              ))}
            </ScrollView>
          </Pressable>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Skills" />
          <View style={styles.skills}>
            {skills.map((s) => (
              <View key={s} style={[styles.skill, { backgroundColor: colors.charcoal }]}>
                <Icon name="check" size={13} color={colors.orange} strokeWidth={3} />
                <Txt variant="label" color={colors.white} style={{ fontSize: 12.5 }}>
                  {s}
                </Txt>
              </View>
            ))}
            {inProgressSkills.map((s) => (
              <View key={s} style={[styles.skill, { backgroundColor: colors.surface }]}>
                <View style={styles.halfDot} />
                <Txt variant="label" style={{ fontSize: 12.5 }}>
                  {s}
                </Txt>
              </View>
            ))}
          </View>
          <Txt variant="small" color={colors.muted}>
            Dark tags are mastered. Light tags are in progress.
          </Txt>
        </View>

        <View style={styles.section}>
          <SectionHeader title="Course progress" />
          <View style={styles.courseList}>
            {perCourse.map(({ course, done, total, ratio }) => (
              <Pressable
                key={course.id}
                accessibilityRole="button"
                accessibilityLabel={`${course.title}, ${done} of ${total} lessons`}
                onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}
                style={styles.courseRow}>
                <View style={[styles.courseDot, { backgroundColor: tones[course.tone].bg }]} />
                <View style={{ flex: 1, gap: 6 }}>
                  <View style={styles.between}>
                    <Txt variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>
                      {course.title}
                    </Txt>
                    <Txt variant="small" color={colors.muted}>
                      {done}/{total}
                    </Txt>
                  </View>
                  <ProgressBar ratio={ratio} color={ratio === 1 ? colors.green : colors.ink} />
                </View>
              </Pressable>
            ))}
            {paths.map((p) => {
              const ratio = p.total ? Math.min(1, p.done / p.total) : 0;
              return (
                <Pressable
                  key={p.id}
                  accessibilityRole="button"
                  accessibilityLabel={`${p.title}, ${p.done} of ${p.total} ${p.unit.replace(/^\d+\s/, '')}`}
                  onPress={() => router.push(p.href)}
                  style={styles.courseRow}>
                  <View style={[styles.courseDot, { backgroundColor: tones[p.tone].bg }]} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <View style={styles.between}>
                      <Txt variant="bodyStrong" numberOfLines={1} style={{ flexShrink: 1 }}>
                        {p.title}
                      </Txt>
                      <Txt variant="small" color={colors.muted}>
                        {p.done}/{p.total}
                      </Txt>
                    </View>
                    <ProgressBar ratio={ratio} color={ratio === 1 ? colors.green : colors.ink} />
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, gap: space.xl },
  titleRow: { paddingTop: space.sm },
  between: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  level: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 18,
    borderRadius: radii.xl,
    backgroundColor: colors.graphite,
  },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexGrow: 1, flexBasis: '45%', padding: 14, borderRadius: radii.lg, gap: 2 },
  section: { gap: space.md },
  badges: { gap: 14, paddingRight: space.gutter },
  badgeItem: { width: 72, alignItems: 'center', gap: 6 },
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 12, borderRadius: 17 },
  halfDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: colors.orange },
  courseList: { gap: 6, padding: 6, borderRadius: radii.lg, backgroundColor: colors.surface },
  courseRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radii.md, backgroundColor: colors.white },
  courseDot: { width: 12, height: 40, borderRadius: 6 },
});
