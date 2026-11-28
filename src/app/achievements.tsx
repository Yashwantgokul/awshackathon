import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ByteTip } from '@/components/companion/byte-tip';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { ChapterBadge, CourseBadge, RankCrest, StatIcon } from '@/components/game/game-icon';
import { SpinningCoin } from '@/components/game/rewards';
import { AchievementBadge } from '@/components/progress/badge';
import { achievements } from '@/data/achievements';
import { progressService } from '@/services';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

type Filter = 'all' | 'achievements' | 'chapters' | 'courses';

const FILTERS: [Filter, string][] = [
  ['all', 'All'],
  ['achievements', 'Achievements'],
  ['chapters', 'Chapters'],
  ['courses', 'Courses'],
];

export default function AchievementsScreen() {
  const { state } = useAppStore();
  const { completed, xp, coins, rank } = useProgress();
  const [filter, setFilter] = useState<Filter>('all');
  const chapters = progressService.moduleBadges(completed);
  const courseBadges = progressService.courseBadges(completed);
  const earnedChapters = chapters.filter((c) => c.earned).length;
  const earnedCourses = courseBadges.filter((c) => c.earned).length;
  const earnedAchievements = achievements.filter((a) => state.unlocked.includes(a.id)).length;
  const total = achievements.length + chapters.length + courseBadges.length;
  const collected = earnedAchievements + earnedChapters + earnedCourses;
  const rankRatio = rank.next ? (xp - rank.min) / (rank.next - rank.min) : 1;
  const ranks = progressService.allRanks;
  const rankIndex = ranks.findIndex((r) => r.name === rank.name);

  // Earned first, then locked, so the collection reads like a trophy shelf.
  const sortedAchievements = [...achievements].sort(
    (a, b) => Number(state.unlocked.includes(b.id)) - Number(state.unlocked.includes(a.id)),
  );
  const sortedChapters = [...chapters].sort((a, b) => Number(b.earned) - Number(a.earned));
  const show = (f: Filter) => filter === 'all' || filter === f;

  return (
    <Screen>
      <ScreenHeader fallback="/progress" title="Achievements" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={styles.rank}>
          <View style={styles.rankTop}>
            <View style={styles.rankArt}>
              <RankCrest rank={rank.name} size={84} />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Txt variant="kicker" color={colors.subtle}>
                CURRENT RANK
              </Txt>
              <Txt variant="h1" color={colors.white} style={{ fontSize: 28, lineHeight: 32 }}>
                {rank.name}
              </Txt>
              <Txt variant="small" color={colors.subtle}>
                {rank.next ? `${rank.next - xp} XP to ${ranks[rankIndex + 1]?.name}` : 'Highest rank reached'}
              </Txt>
              <ProgressBar ratio={rankRatio} color={rank.color} track={colors.slate} height={8} />
            </View>
          </View>
          <View style={styles.ladder}>
            {ranks.map((r, i) => (
              <View key={r.name} style={styles.rung} accessibilityLabel={`${r.name}, ${i <= rankIndex ? 'reached' : `${r.min} XP`}`}>
                <View style={[styles.rungArt, i === rankIndex && { borderColor: r.color, backgroundColor: colors.graphite }]}>
                  <RankCrest rank={r.name} size={34} locked={i > rankIndex} />
                </View>
                <Txt variant="small" color={i <= rankIndex ? colors.white : colors.subtle} style={{ fontSize: 10.5 }}>
                  {i <= rankIndex ? r.name : `${r.min} XP`}
                </Txt>
              </View>
            ))}
          </View>
        </View>

        <ByteTip tip={{ line: `You have collected ${collected} of ${total} badges. ${rank.next ? `Earn ${rank.next - xp} more XP for the next rank.` : 'You hold the top rank!'}`, pose: collected > 0 ? 'cheer' : 'wave', mood: 'happy' }} />

        <View style={styles.stats}>
          <View style={[styles.stat, { backgroundColor: colors.lilacSoft }]}>
            <StatIcon name="badges" size={30} />
            <Txt variant="h2">
              {collected}
              <Txt variant="small" color={colors.muted}>
                /{total}
              </Txt>
            </Txt>
            <Txt variant="small" color={colors.muted}>
              badges
            </Txt>
          </View>
          <View style={[styles.stat, { backgroundColor: colors.yellowSoft }]}>
            <View style={{ height: 30, justifyContent: 'center' }}>
              <SpinningCoin size={28} />
            </View>
            <Txt variant="h2">{coins}</Txt>
            <Txt variant="small" color={colors.muted}>
              coins
            </Txt>
          </View>
          <View style={[styles.stat, { backgroundColor: colors.peach }]}>
            <StatIcon name={state.streak > 0 ? 'streak' : 'streakOff'} size={30} />
            <Txt variant="h2">{state.streak}</Txt>
            <Txt variant="small" color={colors.muted}>
              day streak
            </Txt>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters} accessibilityRole="tablist">
          {FILTERS.map(([id, label]) => (
            <Pressable
              key={id}
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === id }}
              onPress={() => setFilter(id)}
              style={[styles.filter, filter === id && { backgroundColor: colors.charcoal }]}>
              <Txt variant="label" color={filter === id ? colors.white : colors.ink} style={{ fontSize: 12.5 }}>
                {label}
              </Txt>
            </Pressable>
          ))}
        </ScrollView>

        {show('achievements') && (
          <>
            <SectionTitle title="Achievements" count={`${earnedAchievements}/${achievements.length}`} />
            <View style={styles.grid}>
              {sortedAchievements.map((a) => {
                const earned = state.unlocked.includes(a.id);
                return (
                  <View key={a.id} style={[styles.cell, earned ? styles.earnedCell : styles.lockedCell]}>
                    <AchievementBadge achievement={a} earned={earned} size={70} />
                    <Txt variant="title" align="center" color={earned ? colors.ink : colors.muted}>
                      {a.title}
                    </Txt>
                    <Txt variant="small" color={earned ? colors.muted : colors.subtle} align="center">
                      {a.description}
                    </Txt>
                  </View>
                );
              })}
            </View>
          </>
        )}
        {show('chapters') && (
          <>
            <SectionTitle title="Chapter badges" count={`${earnedChapters}/${chapters.length}`} />
            <View style={styles.chapterGrid}>
              {sortedChapters.map(({ course, module, earned }) => (
                <View
                  key={module.id}
                  style={[styles.chapter, earned && { backgroundColor: colors.peach }]}
                  accessibilityLabel={`${module.badge.name}, ${earned ? 'earned' : 'locked'}`}>
                  <View>
                    <ChapterBadge art={module.badge.art} size={48} locked={!earned} />
                    {!earned && <LockChip />}
                  </View>
                  <Txt variant="label" align="center" numberOfLines={1} color={earned ? colors.ink : colors.subtle}>
                    {module.badge.name}
                  </Txt>
                  <Txt variant="small" align="center" numberOfLines={2} color={colors.muted} style={styles.tiny}>
                    {course.title}: {module.title}
                  </Txt>
                </View>
              ))}
            </View>
          </>
        )}

        {show('courses') && (
          <>
            <SectionTitle title="Course badges" count={`${earnedCourses}/${courseBadges.length}`} />
            <Txt variant="small" color={colors.muted} style={{ marginTop: -10 }}>
              Finish a whole course to earn its golden badge.
            </Txt>
            <View style={styles.chapterGrid}>
              {courseBadges.map(({ course, earned }) => (
                <Pressable
                  key={course.id}
                  onPress={() => router.push({ pathname: '/course/[id]', params: { id: course.id } })}
                  style={[styles.chapter, earned && styles.golden]}
                  accessibilityLabel={`${course.badge.name}, ${earned ? 'earned' : 'locked'}`}>
                  <View>
                    <CourseBadge art={course.badge.art} size={52} locked={!earned} />
                    {!earned && <LockChip />}
                  </View>
                  <Txt variant="label" align="center" numberOfLines={1} color={earned ? colors.ink : colors.subtle}>
                    {course.badge.name}
                  </Txt>
                  <Txt variant="small" align="center" numberOfLines={2} color={colors.muted} style={styles.tiny}>
                    {course.title}
                  </Txt>
                </Pressable>
              ))}
            </View>
          </>
        )}

      </View>
    </Screen>
  );
}

function LockChip() {
  return (
    <View style={styles.lockChip}>
      <Icon name="lock" size={10} color={colors.white} />
    </View>
  );
}

function SectionTitle({ title, count }: { title: string; count: string }) {
  return (
    <Txt variant="h2">
      {title}{' '}
      <Txt variant="small" color={colors.muted}>
        {count}
      </Txt>
    </Txt>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.lg },
  rank: { padding: space.lg, borderRadius: radii.xl, backgroundColor: colors.charcoal, gap: space.lg },
  rankTop: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  rankArt: {
    width: 100,
    height: 100,
    borderRadius: 30,
    backgroundColor: colors.slate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ladder: { flexDirection: 'row', justifyContent: 'space-between' },
  rung: { alignItems: 'center', gap: 4, flex: 1 },
  rungArt: {
    width: 50,
    height: 50,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: radii.lg, gap: 2 },
  filters: { gap: 6 },
  filter: { height: 38, paddingHorizontal: 14, borderRadius: 19, backgroundColor: colors.surface, justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cell: { flexGrow: 1, flexBasis: '45%', alignItems: 'center', gap: 6, padding: 16, borderRadius: radii.lg },
  earnedCell: { backgroundColor: colors.surface },
  lockedCell: { borderWidth: 1.5, borderColor: colors.surface, borderStyle: 'dashed' },
  chapterGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chapter: {
    width: '31.8%',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 14,
    paddingHorizontal: 6,
    borderRadius: radii.lg,
    backgroundColor: colors.surface,
  },
  lockChip: {
    position: 'absolute',
    right: -6,
    bottom: -2,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.charcoal,
    borderWidth: 2,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  golden: { backgroundColor: colors.yellowSoft },
  tiny: { fontSize: 10.5, lineHeight: 14 },
});
