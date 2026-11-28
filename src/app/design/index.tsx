import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState, LoadingBlocks } from '@/components/common/bits';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { useResource } from '@/hooks/use-resource';
import { designLabService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { DesignScenario } from '@/types/design';
import { bestRun, formatMs } from '@/utils/design';

const difficultyLook: Record<DesignScenario['difficulty'], { bg: string; fg: string }> = {
  Starter: { bg: colors.greenSoft, fg: colors.green },
  Intermediate: { bg: colors.yellowSoft, fg: '#8A6A12' },
  Advanced: { bg: colors.redSoft, fg: colors.red },
};

/** Scenario list for the System Design Lab. */
export default function DesignLabScreen() {
  const { state } = useAppStore();
  const { data: scenarios, loading, error, reload } = useResource(() => designLabService.listScenarios(), []);

  return (
    <Screen>
      <ScreenHeader fallback="/home" title="System Design Lab" right={<View style={{ width: 46 }} />} />
      <View style={styles.page}>
        <View style={styles.hero}>
          <Byte size={104} pose="point" mood="surprised" />
          <View style={{ flex: 1, gap: 4 }}>
            <Txt variant="h2" color={colors.white}>
              Do not guess. Measure.
            </Txt>
            <Txt variant="small" color="#D8D7DE">
              Choose a design. We deploy it on real containers, hit it with k6, and show what actually happened.
            </Txt>
          </View>
        </View>

        <View style={styles.steps}>
          {['Design', 'Deploy', 'Load test', 'Improve'].map((step, i) => (
            <View key={step} style={styles.stepItem}>
              <View style={styles.stepNumber}>
                <Txt variant="label" color={colors.white} style={{ fontSize: 12 }}>
                  {i + 1}
                </Txt>
              </View>
              <Txt variant="small" align="center" style={{ fontSize: 11.5 }} numberOfLines={1}>
                {step}
              </Txt>
            </View>
          ))}
        </View>

        {!designLabService.available && (
          <View style={styles.warning}>
            <Icon name="info" size={18} color={colors.orangeDeep} />
            <Txt variant="small" style={{ flex: 1 }}>
              This lab runs real infrastructure on AWS, so you need to sign in with Google to use it.
            </Txt>
          </View>
        )}

        <Txt variant="h2">Scenarios</Txt>
        {loading && !scenarios && <LoadingBlocks />}
        {error && !scenarios && (
          <EmptyState icon="info" title="Could not load scenarios" body="Try again in a moment." action="Try again" onAction={reload} />
        )}
        {scenarios?.map((scenario) => {
          const runs = state.design.runs[scenario.id] ?? [];
          const best = bestRun(runs);
          const passed = !!state.design.passed[scenario.id];
          const look = difficultyLook[scenario.difficulty];
          return (
            <Pressable
              key={scenario.id}
              accessibilityRole="button"
              accessibilityLabel={`${scenario.title}, ${scenario.difficulty}${passed ? ', target met' : ''}`}
              onPress={() => router.push({ pathname: '/design/[id]', params: { id: scenario.id } })}
              style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.surfaceAlt }]}>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={styles.tags}>
                  <View style={[styles.tag, { backgroundColor: look.bg }]}>
                    <Txt variant="kicker" color={look.fg}>
                      {scenario.difficulty.toUpperCase()}
                    </Txt>
                  </View>
                  <Txt variant="small" color={colors.muted} numberOfLines={1} style={{ flexShrink: 1 }}>
                    {scenario.tagline}
                  </Txt>
                </View>
                <Txt variant="h3">{scenario.title}</Txt>
                <Txt variant="small" color={colors.muted}>
                  {scenario.load.rate} req/s · p95 under {formatMs(scenario.target.p95Ms)}
                </Txt>
                {best && (
                  <Txt variant="label" color={best.passed ? colors.green : colors.orangeDeep}>
                    Best p95: {formatMs(best.p95Ms)} · {runs.length} {runs.length === 1 ? 'run' : 'runs'}
                  </Txt>
                )}
              </View>
              <View style={[styles.go, passed && { backgroundColor: colors.green }]}>
                <Icon name={passed ? 'check' : 'play'} size={18} color={colors.white} strokeWidth={passed ? 3 : undefined} />
              </View>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.md },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: space.lg, paddingLeft: 6, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  steps: { flexDirection: 'row', gap: 6, padding: 10, borderRadius: radii.md, backgroundColor: colors.surface },
  stepItem: { flex: 1, alignItems: 'center', gap: 4 },
  stepNumber: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  warning: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, borderRadius: radii.md, backgroundColor: colors.peach },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radii.lg, backgroundColor: colors.surface },
  tags: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tag: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  go: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
});
