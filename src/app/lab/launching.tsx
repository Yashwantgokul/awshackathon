import { router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Easing, StyleSheet, View } from 'react-native';

import { Logo } from '@/components/common/brand';
import { Button } from '@/components/common/button';
import { goBack, ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { labSessionService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { LaunchStageId } from '@/types/lab';

const order: LaunchStageId[] = ['preparing', 'configuring', 'connecting', 'ready'];

/** Provisioning sequence for the active lab service (Docker, cloud or simulated), with error and retry states. */
export default function LaunchingScreen() {
  const { lessonId, mode } = useLocalSearchParams<{ lessonId?: string; mode?: string }>();
  const { state, actions } = useAppStore();
  const [stage, setStage] = useState<LaunchStageId>('preparing');
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const failNext = useRef(state.settings.simulateLabFailure);
  const spin = useState(() => new Animated.Value(0))[0];
  const pulse = useState(() => new Animated.Value(0))[0];
  const reduceMotion = state.settings.reduceMotion;
  const studentKey = state.hunt.studentKey;

  useEffect(() => {
    if (reduceMotion) return;
    const a = Animated.loop(Animated.timing(spin, { toValue: 1, duration: 2400, easing: Easing.linear, useNativeDriver: true }));
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1100, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1100, useNativeDriver: true }),
      ]),
    );
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [spin, pulse, reduceMotion]);

  const launch = useCallback(() => {
    let current = true;
    const handle = labSessionService.launch({ onStage: setStage, simulateFailure: failNext.current, studentKey });
    // A simulated failure happens once, so "Try again" demonstrates recovery.
    failNext.current = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    handle.done
      .then((workspace) => {
        if (!current) return;
        if (workspace) {
          actions.setLabFs(workspace.fs);
          actions.setLabCwd(workspace.cwd);
        }
        actions.startLab(lessonId ?? null);
        timer = setTimeout(() => router.replace({ pathname: '/lab/workspace', params: { mode: mode ?? 'cli' } }), 700);
      })
      .catch((e: Error) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
      handle.cancel();
      if (timer) clearTimeout(timer);
    };
  }, [actions, lessonId, mode, studentKey]);

  useEffect(() => launch(), [launch, attempt]);

  const stepIndex = order.indexOf(stage);
  const ratio = error ? stepIndex / 3 : (stepIndex + (stage === 'ready' ? 0 : 0.5)) / 3;
  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  return (
    <Screen
      background={colors.charcoal}
      statusBar="light"
      scroll={false}
      footer={
        error ? (
          <>
            <Button label="Try again" icon="refresh" variant="accent" onPress={() => {
                setError(null);
                setStage('preparing');
                setAttempt((n) => n + 1);
              }} />
            <Button label="Back to lesson" variant="light" onPress={() => goBack('/lab')} />
          </>
        ) : stage === 'ready' ? null : (
          <Button label="Cancel" variant="light" onPress={() => goBack('/lab')} />
        )
      }>
      <ScreenHeader icon="close" tint={colors.white} fallback="/lab" />
      <View style={styles.center}>
        <View style={styles.orbitWrap}>
          <Animated.View style={[styles.orbit, { transform: [{ rotate }] }]}>
            <View style={[styles.satellite, { backgroundColor: error ? colors.alert : colors.orange }]} />
          </Animated.View>
          <Animated.View
            style={[styles.core, { transform: [{ scale }] }, error && { backgroundColor: '#4A2626' }]}>
            {error ? <Icon name="wifi" size={40} color={colors.alert} /> : <Logo size={78} cloud={colors.lavender} screen={colors.night} />}
          </Animated.View>
        </View>

        <View style={{ gap: 6, alignItems: 'center' }}>
          <Txt variant="h1" color={colors.white} align="center">
            {error ? 'Connection failed' : labSessionService.stages[stepIndex].title}
          </Txt>
          <Txt variant="body" color={colors.subtle} align="center" style={{ maxWidth: 300 }}>
            {error ?? labSessionService.stages[stepIndex].detail}
          </Txt>
        </View>

        <View style={styles.steps}>
          <ProgressBar ratio={ratio} color={error ? colors.alert : colors.orange} track={colors.slate} height={6} />
          {labSessionService.stages.slice(0, 3).map((s, i) => {
            const done = i < stepIndex || stage === 'ready';
            const active = i === stepIndex && !error && stage !== 'ready';
            const failed = !!error && i === stepIndex;
            return (
              <View key={s.id} style={styles.step}>
                <View
                  style={[
                    styles.stepMark,
                    done && { backgroundColor: colors.green },
                    failed && { backgroundColor: colors.red },
                  ]}>
                  {done ? (
                    <Icon name="check" size={13} color={colors.white} strokeWidth={3} />
                  ) : failed ? (
                    <Icon name="close" size={13} color={colors.white} strokeWidth={3} />
                  ) : active ? (
                    <ActivityIndicator size="small" color={colors.orange} />
                  ) : null}
                </View>
                <Txt variant="bodyStrong" color={done || active ? colors.white : colors.subtle} style={{ flex: 1 }}>
                  {s.title}
                </Txt>
              </View>
            );
          })}
        </View>

        <View style={styles.demo}>
          <Txt variant="small" color={colors.subtle} align="center">
            {labSessionService.isSimulated ? 'Demo mode · simulated on this device' : 'Live practice computer'}
          </Txt>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xxl, paddingHorizontal: space.gutter },
  orbitWrap: { width: 190, height: 190, alignItems: 'center', justifyContent: 'center' },
  orbit: {
    position: 'absolute',
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1.5,
    borderColor: colors.slate,
    borderStyle: 'dashed',
  },
  satellite: { position: 'absolute', top: 14, left: 26, width: 14, height: 14, borderRadius: 7 },
  core: {
    width: 130,
    height: 130,
    borderRadius: 65,
    backgroundColor: colors.slate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  steps: { alignSelf: 'stretch', gap: 14, padding: 18, borderRadius: radii.xl, backgroundColor: colors.graphite },
  step: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  stepMark: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: colors.slate,
    alignItems: 'center',
    justifyContent: 'center',
  },
  demo: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 12, backgroundColor: colors.graphite },
});
