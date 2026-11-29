import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { SectionHeader } from '@/components/common/bits';
import { ScreenHeader } from '@/components/common/header';
import { Icon, type IconName } from '@/components/common/icon';
import { ProgressBar, ProgressRing } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { DailyQuests } from '@/components/game/quests';
import { Sticker } from '@/components/common/sticker';
import { Txt } from '@/components/common/txt';
import { LearningHeatmap } from '@/components/progress/heatmap';
import { ActivityChart } from '@/components/progress/weekly-chart';
import { courses } from '@/data/courses';
import { flatLessons } from '@/services/mock/courseService';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

const WEEK = 7 * 24 * 60 * 60 * 1000;

export default function ProgressScreen() {
  const { state } = useAppStore();
  const { completed, xp, streak, level, levelRatio } = useProgress();
  const [now] = useState(() => Date.now());

  const coursesDone = courses.filter((c) => flatLessons(c).every((l) => completed.has(l.id))).length;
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
    <Screen>
      <ScreenHeader fallback="/profile" title="Progress" right={<View style={{ width: 46 }} />} />
      <View style={styles.page}>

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
  skills: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  skill: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 34, paddingHorizontal: 12, borderRadius: 17 },
  halfDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: colors.orange },
});
