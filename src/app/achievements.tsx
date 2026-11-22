import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ScreenHeader } from '@/components/common/header';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Sticker } from '@/components/common/sticker';
import { Txt } from '@/components/common/txt';
import { SpinningCoin } from '@/components/game/rewards';
import { AchievementBadge } from '@/components/progress/badge';
import { PixelBadge } from '@/components/progress/pixel-badge';
import { achievements } from '@/data/achievements';
import { progressService } from '@/services';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

type Filter = 'all' | 'achievements' | 'chapters';

export default function AchievementsScreen() {
  const { state } = useAppStore();
  const { completed, xp, coins, rank } = useProgress();
  const [filter, setFilter] = useState<Filter>('all');
  const chapters = progressService.moduleBadges(completed);
  const earnedChapters = chapters.filter((c) => c.earned).length;
  const earnedAchievements = achievements.filter((a) => state.unlocked.includes(a.id)).length;
  const total = achievements.length + chapters.length;
  const collected = earnedAchievements + earnedChapters;
  const rankRatio = rank.next ? (xp - rank.min) / (rank.next - rank.min) : 1;

  // Earned first, then locked, so the collection reads like a trophy shelf.
  const sortedAchievements = [...achievements].sort(
    (a, b) => Number(state.unlocked.includes(b.id)) - Number(state.unlocked.includes(a.id)),
  );
  const sortedChapters = [...chapters].sort((a, b) => Number(b.earned) - Number(a.earned));

  return (
    <Screen>
      <ScreenHeader fallback="/progress" title="Achievements" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={styles.rank}>
          <View style={styles.rankArt}>
            <PixelBadge sprite="cup" size={64} tint={rank.tint} />
          </View>
          <View style={{ flex: 1, gap: 4 }}>
            <Txt variant="kicker" color={colors.subtle}>
              CURRENT RANK
            </Txt>
            <Txt variant="h1" color={colors.white} style={{ fontSize: 26, lineHeight: 30 }}>
              {rank.name}
            </Txt>
            <Txt variant="small" color={colors.subtle}>
              {rank.next ? `${rank.next - xp} XP to the next rank` : 'Highest rank reached'}
            </Txt>
            <ProgressBar ratio={rankRatio} color={rank.tint.b} track={colors.slate} height={6} />
          </View>
        </View>

        <View style={styles.stats}>
          <View style={[styles.stat, { backgroundColor: colors.peach }]}>
            <Sticker name="trophy" width={34} />
            <Txt variant="h2">
              {collected}
              <Txt variant="small" color={colors.muted}>
                /{total}
              </Txt>
            </Txt>
            <Txt variant="small" color={colors.muted}>
              collected
            </Txt>
          </View>
          <View style={[styles.stat, { backgroundColor: colors.yellowSoft }]}>
            <View style={{ height: 34, justifyContent: 'center' }}>
              <SpinningCoin size={28} />
            </View>
            <Txt variant="h2">{coins}</Txt>
            <Txt variant="small" color={colors.muted}>
              coins
            </Txt>
          </View>
          <View style={[styles.stat, { backgroundColor: colors.lilacSoft }]}>
            <View style={{ height: 34, justifyContent: 'center' }}>
              <PixelBadge sprite="flame" size={26} />
            </View>
            <Txt variant="h2">{state.streak}</Txt>
            <Txt variant="small" color={colors.muted}>
              day streak
            </Txt>
          </View>
        </View>

        <View style={styles.filters} accessibilityRole="tablist">
          {(
            [
              ['all', 'All'],
              ['achievements', 'Achievements'],
              ['chapters', 'Chapter badges'],
            ] as [Filter, string][]
          ).map(([id, label]) => (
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
        </View>

        {filter !== 'chapters' && (
          <>
            <Txt variant="h2">
              Achievements{' '}
              <Txt variant="small" color={colors.muted}>
                {earnedAchievements}/{achievements.length}
              </Txt>
            </Txt>
            <View style={styles.grid}>
              {sortedAchievements.map((a) => {
                const earned = state.unlocked.includes(a.id);
                return (
                  <View key={a.id} style={[styles.cell, earned ? styles.earnedCell : styles.lockedCell]}>
                    <AchievementBadge achievement={a} earned={earned} size={74} />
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

        {filter !== 'achievements' && (
          <>
            <Txt variant="h2">
              Chapter badges{' '}
              <Txt variant="small" color={colors.muted}>
                {earnedChapters}/{chapters.length}
              </Txt>
            </Txt>
            <View style={styles.chapterGrid}>
              {sortedChapters.map(({ course, module, earned }) => (
                <View
                  key={module.id}
                  style={[styles.chapter, earned && { backgroundColor: colors.peach }]}
                  accessibilityLabel={`${module.badge.name}, ${earned ? 'earned' : 'locked'}`}>
                  <PixelBadge sprite={module.badge.sprite} size={44} locked={!earned} />
                  <Txt variant="label" align="center" numberOfLines={1} color={earned ? colors.ink : colors.subtle}>
                    {earned ? module.badge.name : '???'}
                  </Txt>
                  <Txt variant="small" align="center" numberOfLines={2} color={colors.muted} style={{ fontSize: 10.5, lineHeight: 14 }}>
                    {course.title}: {module.title}
                  </Txt>
                </View>
              ))}
            </View>
          </>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.lg },
  rank: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: space.lg,
    borderRadius: radii.xl,
    backgroundColor: colors.charcoal,
  },
  rankArt: {
    width: 92,
    height: 92,
    borderRadius: 28,
    backgroundColor: colors.slate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, alignItems: 'center', paddingVertical: 14, borderRadius: radii.lg, gap: 2 },
  filters: { flexDirection: 'row', gap: 6 },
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
});
