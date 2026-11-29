import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState, LoadingBlocks } from '@/components/common/bits';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { RankCrest } from '@/components/game/game-icon';
import { RCA_POINTS, rcaTierFor, rcaTierProgress } from '@/data/rca-tiers';
import { useResource } from '@/hooks/use-resource';
import { rcaService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { RcaDifficulty } from '@/types/rca';

const difficultyLook: Record<RcaDifficulty, { bg: string; fg: string }> = {
  Easy: { bg: colors.greenSoft, fg: colors.green },
  Medium: { bg: colors.yellowSoft, fg: '#8A6A12' },
  Hard: { bg: colors.redSoft, fg: colors.red },
};

const scoring = [
  { label: 'Root cause', points: RCA_POINTS.cause, color: colors.orange },
  { label: 'Evidence', points: RCA_POINTS.evidence, color: colors.lavender },
  { label: 'Fix', points: RCA_POINTS.fix, color: colors.green },
  { label: 'Speed', points: RCA_POINTS.speed, color: colors.yellow },
];

/** The arena: rating, how scoring works and the list of incidents. */
export default function RcaArenaScreen() {
  const { state } = useAppStore();
  const { data: cases, loading, error, reload } = useResource(() => rcaService.listCases(), []);
  const { rating, played } = state.rca;
  const tier = rcaTierFor(rating);
  const records = Object.values(played);
  const wins = records.filter((r) => r.placement === 1).length;
  const [rules, setRules] = useState(false);
  const firstNew = cases?.find((c) => !played[c.id])?.id;

  return (
    <Screen>
      <ScreenHeader fallback="/labs" title="RCA Arena" right={<View style={{ width: 46 }} />} />
      <View style={styles.page}>
        <View style={styles.hero}>
          <RankCrest rank={tier.name} size={72} />
          <View style={{ flex: 1, gap: 4 }}>
            <Txt variant="kicker" color={colors.orangeSoft}>
              {tier.name.toUpperCase()} INVESTIGATOR
            </Txt>
            <Txt variant="display" color={colors.white} style={{ fontSize: 32, lineHeight: 36 }}>
              {rating}
            </Txt>
            <ProgressBar ratio={rcaTierProgress(rating)} color={colors.orange} track={colors.slate} height={6} />
            <Txt variant="small" color={colors.subtle}>
              {tier.next ? `${tier.next - rating} to next tier` : 'Top tier reached'} · {records.length} played · {wins} won
            </Txt>
          </View>
        </View>

        <View style={styles.steps}>
          {['Read the clues', 'Pin the proof', 'Name cause and fix'].map((step, i) => (
            <View key={step} style={styles.step}>
              <View style={styles.stepNum}>
                <Txt variant="label" color={colors.white} style={{ fontSize: 12 }}>
                  {i + 1}
                </Txt>
              </View>
              <Txt variant="small" align="center" style={{ fontSize: 11.5 }}>
                {step}
              </Txt>
            </View>
          ))}
        </View>

        <Pressable accessibilityRole="button" accessibilityState={{ expanded: rules }} onPress={() => setRules((v) => !v)} style={styles.rulesHead}>
          <Txt variant="label" style={{ flex: 1 }}>
            How scoring works
          </Txt>
          <View style={{ transform: [{ rotate: rules ? '180deg' : '0deg' }] }}>
            <Icon name="chevronDown" size={16} color={colors.ink} strokeWidth={2.2} />
          </View>
        </Pressable>
        {rules && (
          <View style={styles.rules}>
            <Txt variant="small" color={colors.muted}>
              A correct guess without proof scores low. You play against practice bots, and your first try at each incident is ranked.
            </Txt>
            <View style={styles.points}>
              {scoring.map((s) => (
                <View key={s.label} style={styles.point}>
                  <View style={[styles.pointDot, { backgroundColor: s.color }]} />
                  <Txt variant="title">{s.points}</Txt>
                  <Txt variant="small" color={colors.muted} style={{ fontSize: 11 }} numberOfLines={1}>
                    {s.label}
                  </Txt>
                </View>
              ))}
            </View>
          </View>
        )}

        <Txt variant="h2">Incidents</Txt>
        {loading && !cases && <LoadingBlocks />}
        {error && !cases && (
          <EmptyState icon="info" title="Could not load incidents" body="Check your connection and try again." action="Try again" onAction={reload} />
        )}
        {cases?.map((c) => {
          const record = played[c.id];
          const look = difficultyLook[c.difficulty];
          return (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              accessibilityLabel={`${c.title}, ${c.difficulty}${record ? `, finished ${record.score} points` : ''}`}
              onPress={() => router.push({ pathname: '/rca/[id]', params: { id: c.id } })}
              style={({ pressed }) => [styles.case, pressed && { backgroundColor: colors.surfaceAlt }]}>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={styles.tags}>
                  <View style={[styles.tag, { backgroundColor: look.bg }]}>
                    <Txt variant="kicker" color={look.fg}>
                      {c.difficulty.toUpperCase()}
                    </Txt>
                  </View>
                  <Txt variant="small" color={colors.muted} numberOfLines={1} style={{ flexShrink: 1 }}>
                    {c.service} · {Math.round(c.timeLimit / 60)} min
                  </Txt>
                </View>
                <Txt variant="title">{c.title}</Txt>
                {c.id === firstNew && (
                  <Txt variant="label" color={colors.violetDeep}>
                    Start here
                  </Txt>
                )}
                <Txt variant="small" color={colors.red} numberOfLines={1}>
                  {c.impact}
                </Txt>
              </View>
              {record ? (
                <View style={styles.done}>
                  <Txt variant="title">#{record.placement}</Txt>
                  <Txt variant="small" color={colors.muted}>
                    {record.score}
                  </Txt>
                </View>
              ) : (
                <View style={styles.play}>
                  <Icon name="play" size={18} color={colors.white} />
                </View>
              )}
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.md },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: space.lg, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  steps: { flexDirection: 'row', gap: 6, padding: 10, borderRadius: radii.md, backgroundColor: colors.surface },
  step: { flex: 1, alignItems: 'center', gap: 4 },
  stepNum: { width: 24, height: 24, borderRadius: 12, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  rulesHead: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingHorizontal: 14, borderRadius: radii.md, backgroundColor: colors.surface },
  rules: { padding: 14, gap: 8, borderRadius: radii.lg, backgroundColor: colors.surface },
  points: { flexDirection: 'row', gap: 6, marginTop: 4 },
  point: { flex: 1, alignItems: 'center', gap: 2, paddingVertical: 8, borderRadius: 12, backgroundColor: colors.white },
  pointDot: { width: 8, height: 8, borderRadius: 4 },
  case: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radii.lg, backgroundColor: colors.surface },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  play: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  done: { minWidth: 48, alignItems: 'center' },
});
