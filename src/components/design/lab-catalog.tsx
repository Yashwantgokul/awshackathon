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
import type { DesignScenario, LabSubject } from '@/types/design';
import { bestCheck } from '@/utils/design';

const difficultyLook: Record<DesignScenario['difficulty'], { bg: string; fg: string }> = {
  Starter: { bg: colors.greenSoft, fg: colors.green },
  Intermediate: { bg: colors.yellowSoft, fg: '#8A6A12' },
  Advanced: { bg: colors.redSoft, fg: colors.red },
};

export function LabCatalog({ title, subject }: { title: string; subject?: LabSubject }) {
  const { state } = useAppStore();
  const { data: scenarios, loading, error, reload } = useResource(() => designLabService.listScenarios(), []);

  return (
    <Screen>
      <ScreenHeader fallback="/labs" title={title} right={<View style={{ width: 46 }} />} />
      <View style={styles.page}>
        <View style={styles.hero}>
          <Byte size={104} pose="point" mood="surprised" />
          <View style={{ flex: 1, gap: 4 }}>
            <Txt variant="h2" color={colors.white}>
              Run it. Break it. Fix it live.
            </Txt>
            <Txt variant="small" color="#D8D7DE">
              {subject
                ? 'Run an activity, deploy changes, and replay the same challenge.'
                : 'Each scenario starts a real system with a live link. A crowd uses it while you change the design and watch what happens.'}
            </Txt>
          </View>
        </View>

        <View style={styles.steps}>
          {['Go live', 'Add traffic', 'Redesign', 'Pass the check'].map((step, i) => (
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
              This lab runs real servers on AWS, so you need to sign in with Google to use it.
            </Txt>
          </View>
        )}

        <Txt variant="h2">Scenarios</Txt>
        {loading && !scenarios && <LoadingBlocks />}
        {error && !scenarios && (
          <EmptyState icon="info" title="Could not load scenarios" body="Try again in a moment." action="Try again" onAction={reload} />
        )}
        {/* Live labs first, coming-soon ones after, each group in its usual order. */}
        {(scenarios ?? []).filter((scenario) => scenario.subject === subject).sort((a, b) => Number(a.status !== 'live') - Number(b.status !== 'live')).map((scenario) => {
          const checks = state.design.checks?.[scenario.id] ?? [];
          const best = bestCheck(checks);
          const passed = !!state.design.passed?.[scenario.id];
          const soon = scenario.status !== 'live';
          const look = difficultyLook[scenario.difficulty];
          return (
            <Pressable
              key={scenario.id}
              accessibilityRole="button"
              accessibilityState={{ disabled: soon }}
              accessibilityLabel={`${scenario.title}, ${scenario.difficulty}${soon ? ', coming soon' : ''}${passed ? ', goal met' : ''}`}
              disabled={soon}
              onPress={() => router.push(subject
                ? { pathname: '/subject-labs/[subject]/[id]', params: { subject, id: scenario.id } }
                : { pathname: '/design/[id]', params: { id: scenario.id } })}
              style={({ pressed }) => [styles.card, pressed && { backgroundColor: colors.surfaceAlt }, soon && { opacity: 0.6 }]}>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={styles.tags}>
                  <View style={[styles.tag, { backgroundColor: soon ? colors.surfaceAlt : look.bg }]}>
                    <Txt variant="kicker" color={soon ? colors.muted : look.fg}>
                      {soon ? 'COMING SOON' : scenario.difficulty.toUpperCase()}
                    </Txt>
                  </View>
                  <Txt variant="small" color={colors.muted} numberOfLines={1} style={{ flexShrink: 1 }}>
                    {scenario.tagline}
                  </Txt>
                </View>
                <Txt variant="h3">{scenario.title}</Txt>
                <Txt variant="small" color={colors.muted}>
                  {scenario.moment}
                </Txt>
                {best && (
                  <Txt variant="label" color={best.passed ? colors.green : colors.orangeDeep}>
                    Best check: {Math.round(best.goodPct)}% · {checks.length} {checks.length === 1 ? 'check' : 'checks'}
                  </Txt>
                )}
                {checks.some((c) => c.passed) && (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`My peak card for ${scenario.title}`}
                    onPress={() => router.push({ pathname: '/peak-card', params: { scenario: scenario.id } })}
                    style={styles.cardLink}>
                    <Icon name="trophy" size={14} color={colors.ink} />
                    <Txt variant="label" style={{ fontSize: 12 }}>
                      My peak card
                    </Txt>
                  </Pressable>
                )}
              </View>
              <View style={[styles.go, passed && { backgroundColor: colors.green }, soon && { backgroundColor: colors.subtle }]}>
                <Icon name={passed ? 'check' : soon ? 'lock' : 'play'} size={18} color={colors.white} strokeWidth={passed ? 3 : undefined} />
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
  cardLink: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', marginTop: 2, paddingHorizontal: 10, paddingVertical: 6, borderRadius: radii.pill, backgroundColor: colors.yellow },
  go: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
});
