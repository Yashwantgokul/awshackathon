import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Icon, type IconName } from '@/components/common/icon';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { TaskCard } from '@/components/lessons/task-card';
import { DesktopPreview } from '@/components/virtual-lab/preview';
import { labTasks } from '@/data/lessons';
import { labSessionService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

export default function LabIntroScreen() {
  const simulated = labSessionService.isSimulated;
  const cloudSpecs = labSessionService.specs;
  const specs: { icon: IconName; label: string; value: string }[] = [
    { icon: 'clock', label: 'Session', value: `${labSessionService.sessionMinutes} minutes` },
    { icon: 'layers', label: 'System', value: simulated ? 'Linux desktop' : (cloudSpecs?.system ?? 'Debian · XFCE') },
    { icon: 'wifi', label: 'Connection', value: simulated ? 'Demo preview' : (cloudSpecs?.connection ?? 'Docker · no internet') },
    { icon: 'cpu', label: 'Resources', value: simulated ? '2 vCPU · 4 GB*' : (cloudSpecs?.resources ?? '1 CPU · 512 MB') },
  ];
  const tools: { icon: IconName; label: string; ready: boolean }[] = [
    ...(simulated ? [] : [{ icon: 'grid' as const, label: 'Full desktop', ready: true }]),
    { icon: 'folder', label: 'Files', ready: true },
    { icon: 'terminal', label: 'Terminal', ready: true },
    { icon: 'task', label: 'Task checker', ready: true },
    { icon: 'file', label: 'Text editor', ready: !simulated },
  ];
  const { lessonId } = useLocalSearchParams<{ lessonId?: string }>();
  const { state } = useAppStore();
  const running = state.lab.status === 'ready';
  const taskLesson = lessonId ?? state.lab.lessonId ?? undefined;
  const task = taskLesson ? labTasks[taskLesson] : undefined;

  // The terminal sends only text, so it is offered first for students on a weak connection.
  const start = (mode: 'cli' | 'gui') => {
    if (running) router.push({ pathname: '/lab/workspace', params: { mode } });
    else router.push({ pathname: '/lab/launching', params: { mode, ...(taskLesson ? { lessonId: taskLesson } : {}) } });
  };

  return (
    <Screen
      footer={
        <>
          <Button label={running ? 'Resume in terminal' : 'Connect with terminal'} icon="terminal" variant="accent" onPress={() => start('cli')} />
          <Button label={running ? 'Resume in desktop' : 'Connect with desktop'} icon="grid" variant="secondary" size="md" onPress={() => start('gui')} />
          <Txt variant="small" color={colors.muted} align="center">
            The terminal uses much less internet. Choose the desktop on a good connection.
          </Txt>
        </>
      }>
      <ScreenHeader fallback="/home" title="Virtual computer" right={<View style={{ width: 46 }} />} />
      <View style={styles.body}>
        <View style={styles.hero}>
          <DesktopPreview />
          <View style={styles.badge}>
            <View style={[styles.dot, { backgroundColor: running ? '#5BC489' : colors.orange }]} />
            <Txt variant="small" color={colors.white} style={{ fontSize: 11.5, fontFamily: 'PlusJakartaSans_600SemiBold' }}>
              {running ? 'Session running' : 'Preview'}
            </Txt>
          </View>
        </View>

        <View style={{ gap: space.sm }}>
          <Txt variant="h1">Your virtual computer</Txt>
          <Txt variant="body" color={colors.muted}>
            Access a temporary Linux computer directly from your phone. Practise, experiment and learn
            without installing anything.
          </Txt>
        </View>

        <View style={styles.grid}>
          {specs.map((s) => (
            <View key={s.label} style={styles.spec}>
              <Icon name={s.icon} size={18} color={colors.violetDeep} />
              <Txt variant="small" color={colors.muted}>
                {s.label}
              </Txt>
              <Txt variant="bodyStrong" numberOfLines={1}>
                {s.value}
              </Txt>
            </View>
          ))}
        </View>

        <View style={{ gap: space.md }}>
          <Txt variant="h3">Tools inside</Txt>
          <View style={styles.tools}>
            {tools.map((t) => (
              <View key={t.label} style={[styles.tool, !t.ready && { opacity: 0.55 }]}>
                <Icon name={t.icon} size={16} color={colors.ink} />
                <Txt variant="label">{t.label}</Txt>
                {!t.ready && (
                  <Txt variant="small" color={colors.muted} style={{ fontSize: 11 }}>
                    soon
                  </Txt>
                )}
              </View>
            ))}
          </View>
        </View>

        {task && <TaskCard task={task} compact />}

        <View style={styles.notice}>
          <Icon name="clock" size={20} color={colors.ink} />
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="title">This workspace is temporary</Txt>
            <Txt variant="small" color={colors.ink}>
              Your workspace is created for your learning session. Save the work you want to keep before
              ending your session.
            </Txt>
          </View>
        </View>

        <Txt variant="small" color={colors.subtle}>
          {simulated
            ? '*Illustrative. This build runs a simulated computer on your phone; no cloud session is started.'
            : 'Your commands run in a private Linux container that is deleted when your session ends.'}
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  body: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.xl },
  hero: { padding: 10, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  badge: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    height: 28,
    borderRadius: 14,
    backgroundColor: 'rgba(13,13,15,0.7)',
  },
  dot: { width: 7, height: 7, borderRadius: 4 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  spec: {
    flexGrow: 1,
    flexBasis: '45%',
    gap: 4,
    padding: 14,
    borderRadius: radii.lg,
    backgroundColor: colors.lilacSoft,
  },
  tools: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tool: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    height: 40,
    paddingHorizontal: 14,
    borderRadius: 20,
    backgroundColor: colors.surface,
  },
  notice: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: radii.lg,
    backgroundColor: colors.yellowSoft,
  },
});
