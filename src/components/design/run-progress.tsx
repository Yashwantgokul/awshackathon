import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { colors, radii, space } from '@/theme/tokens';
import type { DesignRunState, DesignScenario, DesignStageId } from '@/types/design';

const STAGES: { id: DesignStageId; title: string; detail: string }[] = [
  { id: 'provisioning', title: 'Creating private network', detail: 'Starting your database and cache' },
  { id: 'seeding', title: 'Loading real data', detail: 'Filling tables and building indexes' },
  { id: 'deploying', title: 'Deploying your design', detail: 'Starting app servers and load balancer' },
  { id: 'loadtest', title: 'Running k6 load test', detail: 'Sending real traffic to your system' },
  { id: 'analysis', title: 'Reading the results', detail: 'Checking latency, errors and cost' },
  { id: 'teardown', title: 'Cleaning up', detail: 'Deleting everything that was created' },
];

export function RunProgress({ run, scenario }: { run: DesignRunState | null; scenario: DesignScenario }) {
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const started = Date.now();
    const timer = setInterval(() => setSeconds(Math.floor((Date.now() - started) / 1000)), 500);
    return () => clearInterval(timer);
  }, []);

  const queued = !run || run.stage === 'queued';
  const current = queued ? -1 : STAGES.findIndex((s) => s.id === run.stage);

  return (
    <View style={styles.root}>
      <View style={styles.hero}>
        <Byte size={100} pose="point" mood="thinking" talking={!queued} />
        <View style={{ flex: 1, gap: 3 }}>
          <Txt variant="kicker" color={colors.orangeSoft}>
            REAL DEPLOYMENT · {seconds}s
          </Txt>
          <Txt variant="h2" color={colors.white}>
            {queued
              ? run?.queuePosition
                ? `In line, position ${run.queuePosition}`
                : 'Getting ready'
              : STAGES[current]?.title}
          </Txt>
          <Txt variant="small" color={colors.subtle}>
            {queued ? 'Runs happen one at a time.' : STAGES[current]?.detail}
          </Txt>
        </View>
      </View>
      <ProgressBar ratio={(current + 1) / STAGES.length} color={colors.orange} height={7} label="Deployment progress" />
      <View style={styles.list}>
        {STAGES.map((stage, i) => {
          const done = i < current;
          const now = i === current;
          return (
            <View key={stage.id} style={styles.step}>
              <View style={[styles.mark, done && { backgroundColor: colors.green }, now && { backgroundColor: colors.charcoal }]}>
                {done ? (
                  <Icon name="check" size={13} color={colors.white} strokeWidth={3} />
                ) : now ? (
                  <ActivityIndicator size="small" color={colors.orange} />
                ) : null}
              </View>
              <Txt variant="bodyStrong" color={done || now ? colors.ink : colors.subtle} style={{ flex: 1 }}>
                {stage.title}
              </Txt>
            </View>
          );
        })}
      </View>
      <Txt variant="small" color={colors.muted} align="center">
        Sending {scenario.load.rate} requests per second for {scenario.load.seconds} seconds. A run takes about a minute.
      </Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.lg },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: space.lg, paddingLeft: 6, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  list: { gap: 12, padding: 16, borderRadius: radii.lg, backgroundColor: colors.surface },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: { width: 26, height: 26, borderRadius: 13, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' },
});
