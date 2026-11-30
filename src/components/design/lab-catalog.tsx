import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { EmptyState, LoadingBlocks } from '@/components/common/bits';
import { CourseArt } from '@/components/common/art';
import { Icon } from '@/components/common/icon';
import { labArt } from '@/components/common/lab-art';
import { TabPage } from '@/components/common/tab-page';
import { Txt } from '@/components/common/txt';
import { upcomingLabs } from '@/data/lab-subjects';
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
    <TabPage back="/labs" color={colors.yellow} title={title} subtitle="Run it. Break it. Fix it live." image={subject ? undefined : labArt.servers}
      art={subject ? <CourseArt kind={subject === 'cn' ? 'network' : subject === 'dbms' ? 'database' : 'os'} width={140} /> : undefined}>
      <View style={{ gap: space.md }}>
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
        {subject && (scenarios ?? []).length > 0 && upcomingLabs[subject].map((lab) => (
          <View key={lab.title} accessible accessibilityLabel={`${lab.title}, coming soon`} style={[styles.card, { opacity: 0.6 }]}>
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.tags}>
                <View style={[styles.tag, { backgroundColor: colors.surfaceAlt }]}>
                  <Txt variant="kicker" color={colors.muted}>COMING SOON</Txt>
                </View>
                <Txt variant="small" color={colors.muted} numberOfLines={1} style={{ flexShrink: 1 }}>
                  {lab.tagline}
                </Txt>
              </View>
              <Txt variant="h3">{lab.title}</Txt>
              <Txt variant="small" color={colors.muted}>
                {lab.moment}
              </Txt>
            </View>
            <View style={[styles.go, { backgroundColor: colors.subtle }]}>
              <Icon name="lock" size={18} color={colors.white} />
            </View>
          </View>
        ))}
      </View>
    </TabPage>
  );
}

const styles = StyleSheet.create({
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
