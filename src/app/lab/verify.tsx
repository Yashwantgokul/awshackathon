import { router } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { PixelConfetti, SpinningCoin } from '@/components/game/rewards';
import { TaskCard } from '@/components/lessons/task-card';
import { labTasks } from '@/data/lessons';
import { labSessionService } from '@/services';
import { buildLesson } from '@/services/mock/courseService';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { VerifyResult } from '@/types/lab';

/** Checks the practice computer against the lesson's task. */
export default function VerifyScreen() {
  const { state, actions } = useAppStore();
  const lessonId = state.lab.lessonId;
  const task = lessonId ? labTasks[lessonId] : undefined;
  const [result, setResult] = useState<VerifyResult | null>(null);
  const [checking, setChecking] = useState(true);

  const check = useCallback(() => {
    if (!task) return;
    setChecking(true);
    setResult(null);
    labSessionService.verifyTask(task, state.lab.fs).then((r) => {
      setResult(r);
      setChecking(false);
    });
  }, [task, state.lab.fs]);

  // Verify once on arrival.
  useEffect(() => {
    if (!task) return;
    let active = true;
    labSessionService.verifyTask(task, state.lab.fs).then((r) => {
      if (!active) return;
      setResult(r);
      setChecking(false);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!task || !lessonId) {
    return (
      <Screen>
        <ScreenHeader fallback="/lab/workspace" />
        <EmptyState icon="task" title="No task to check" body="Open a lab lesson to get a practical task." action="Back to lab" onAction={() => goBack('/lab')} />
      </Screen>
    );
  }

  const complete = () => {
    const lesson = buildLesson(lessonId);
    actions.completeLesson(lessonId, lesson?.xp ?? 50);
    void labSessionService.endSession();
    actions.endLab();
    router.dismissAll();
    router.replace('/complete');
  };

  const passed = result?.passed;
  const lessonXp = buildLesson(lessonId)?.xp ?? 50;

  return (
    <Screen
      footer={
        checking ? null : passed ? (
          <Button label="Complete lesson" iconRight="arrowRight" onPress={complete} />
        ) : (
          <>
            <Button label="Back to my computer" icon="monitor" variant="accent" onPress={() => goBack('/lab/workspace')} />
            <Button label="Check again" variant="secondary" icon="refresh" onPress={check} />
          </>
        )
      }>
      <ScreenHeader fallback="/lab/workspace" title="Task check" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View
          style={[
            styles.status,
            { backgroundColor: checking ? colors.surface : passed ? colors.greenSoft : colors.peach },
          ]}>
          <View
            style={[
              styles.badge,
              { backgroundColor: checking ? colors.charcoal : passed ? colors.green : colors.orange },
            ]}>
            {checking ? (
              <ActivityIndicator color={colors.white} />
            ) : (
              <Icon name={passed ? 'check' : 'refresh'} size={34} color={colors.white} strokeWidth={2.6} />
            )}
          </View>
          <Txt variant="h1" align="center">
            {checking ? 'Checking your work…' : result?.title}
          </Txt>
          <Txt variant="body" color={colors.muted} align="center" style={{ maxWidth: 300 }}>
            {checking ? 'Looking inside your virtual computer for the result of the task.' : result?.message}
          </Txt>
          {passed && (
            <View style={styles.loot}>
              <View style={[styles.lootChip, { backgroundColor: colors.yellow }]}>
                <Icon name="bolt" size={15} color={colors.ink} />
                <Txt variant="label">+{lessonXp} XP</Txt>
              </View>
              <View style={[styles.lootChip, { backgroundColor: colors.white }]}>
                <SpinningCoin size={18} />
                <Txt variant="label">+15 coins</Txt>
              </View>
            </View>
          )}
        </View>

        {!checking && !passed && (
          <View style={styles.tip}>
            <Icon name="info" size={18} color={colors.orangeDeep} />
            <Txt variant="body" style={{ flex: 1 }}>
              {task.hint}
            </Txt>
          </View>
        )}

        <TaskCard task={task} compact={!!passed} />
      </View>
      {passed && <PixelConfetti />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.lg, gap: space.lg },
  status: { alignItems: 'center', gap: space.md, padding: space.xl, borderRadius: radii.xl },
  badge: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  loot: { flexDirection: 'row', gap: 8, marginTop: 4 },
  lootChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderBottomWidth: 4,
    borderColor: colors.ink,
  },
  tip: { flexDirection: 'row', gap: 10, padding: 14, borderRadius: radii.md, backgroundColor: colors.yellowSoft },
});
