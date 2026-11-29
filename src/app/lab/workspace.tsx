import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Sparkles } from '@/components/common/brand';
import { Button } from '@/components/common/button';
import { Icon, type IconName } from '@/components/common/icon';
import { Toast, useToast } from '@/components/common/toast';
import { Txt } from '@/components/common/txt';
import { TaskCard } from '@/components/lessons/task-card';
import { DesktopView } from '@/components/virtual-lab/desktop-view';
import { FilesView } from '@/components/virtual-lab/files-view';
import { TerminalView } from '@/components/virtual-lab/terminal-view';
import { labTasks } from '@/data/lessons';
import { labSessionService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import { formatClock } from '@/utils/format';

type View_ = 'desktop' | 'files' | 'terminal' | 'task';

const tabs: { id: View_; icon: IconName; label: string }[] = [
  { id: 'desktop', icon: 'grid', label: 'Desktop' },
  { id: 'files', icon: 'folder', label: 'Files' },
  { id: 'terminal', icon: 'terminal', label: 'Terminal' },
  { id: 'task', icon: 'task', label: 'Task' },
];

function useCountdown(startedAt: number | null, minutes: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (!startedAt) return minutes * 60;
  return minutes * 60 - (now - startedAt) / 1000;
}

export default function WorkspaceScreen() {
  const insets = useSafeAreaInsets();
  const { state, actions } = useAppStore();
  const { lab } = state;
  const task = lab.lessonId ? labTasks[lab.lessonId] : undefined;
  // Terminal unless the desktop was asked for.
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const gui = mode === 'gui';
  const [view, setView] = useState<View_>(task ? 'task' : gui ? 'desktop' : 'terminal');
  const [desktopOn, setDesktopOn] = useState(gui);
  const realDesktop = !labSessionService.isSimulated;
  const [full, setFull] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const toast = useToast();
  const remaining = useCountdown(lab.startedAt, labSessionService.sessionMinutes);

  // Guard against opening the workspace without a session (e.g. a refresh).
  // Checked on mount only, so ending the session elsewhere doesn't race this redirect.
  useEffect(() => {
    if (lab.status !== 'ready') router.replace('/lab');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openView = (next: View_) => {
    setView(next);
    // In terminal mode the desktop disconnects when you leave it, so it stops using data.
    if (!gui && next !== 'desktop') setDesktopOn(false);
    // Picks up anything the student changed in the graphical desktop. The terminal itself
    // needs no file list, so terminal mode only fetches it for the Files tab.
    if (realDesktop && (next === 'files' || (gui && next === 'terminal'))) {
      void labSessionService.refreshFiles().then((fs) => {
        if (fs) actions.setLabFs(fs);
      });
    }
  };

  const end = () => {
    setConfirmEnd(false);
    const lessonId = lab.lessonId;
    // Frees the cloud computer right away instead of waiting for it to time out.
    void labSessionService.endSession();
    actions.endLab();
    if (lessonId) router.replace({ pathname: '/lesson/[id]', params: { id: lessonId } });
    else router.replace('/home');
  };

  const suggestions = task?.check.kind === 'fileExists' ? ['pwd', 'ls', 'cd MyFirstLab', 'touch hello.txt', 'help'] : ['help', 'pwd', 'ls', 'mkdir projects', 'cd ..'];
  if (lab.lessonId === 'lx-2-1') suggestions.splice(3, 1, 'touch notes.txt');

  const desktopApps: { icon: IconName; label: string; go: View_; tint: string }[] = [
    { icon: 'folder', label: 'Files', go: 'files', tint: colors.yellow },
    { icon: 'terminal', label: 'Terminal', go: 'terminal', tint: colors.lilacLine },
    { icon: 'task', label: 'My task', go: 'task', tint: colors.orange },
  ];

  return (
    <View style={[styles.root, { paddingTop: full ? insets.top : insets.top + 4 }]}>
      <StatusBar style="light" />

      {!full && (
        <View style={styles.top}>
          <View style={{ flex: 1, gap: 2 }}>
            <Txt variant="title" color={colors.white} numberOfLines={1}>
              Virtual computer
            </Txt>
            <View style={styles.status}>
              <View style={styles.live} />
              <Txt variant="small" color={colors.subtle} style={{ fontSize: 11.5 }}>
                {labSessionService.isSimulated ? 'Demo preview' : 'Live computer'} · {formatClock(remaining)} left
              </Txt>
            </View>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Expand workspace" onPress={() => setFull(true)} style={styles.topBtn}>
            <Icon name="expand" size={18} color={colors.white} />
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => setConfirmEnd(true)} style={styles.endBtn}>
            <Icon name="power" size={16} color={colors.white} strokeWidth={2.2} />
            <Txt variant="label" color={colors.white}>
              End
            </Txt>
          </Pressable>
        </View>
      )}

      <KeyboardAvoidingView
        style={[styles.stage, (full || (realDesktop && view === 'desktop')) && styles.stageEdge]}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={insets.top}>
        {/* A real desktop stays laid out while hidden, so its screen size never collapses. */}
        <View style={[styles.pane, view !== 'desktop' && (realDesktop && desktopOn ? styles.behind : styles.hidden)]}>
          {realDesktop ? (
            desktopOn ? (
              <DesktopView active={view === 'desktop'} />
            ) : (
              <View style={styles.gate}>
                <Icon name="grid" size={30} color={colors.orange} />
                <Txt variant="h3" color={colors.white} align="center">
                  Desktop is off to save data
                </Txt>
                <Txt variant="small" color={colors.subtle} align="center">
                  It streams your whole screen and uses much more internet than the terminal.
                </Txt>
                <Button label="Connect desktop" icon="grid" variant="accent" size="md" onPress={() => setDesktopOn(true)} />
              </View>
            )
          ) : (
            <View style={styles.desktop}>
              <Sparkles width={360} height={420} />
              <View style={styles.panel}>
                <Txt variant="small" color={colors.white} style={styles.panelText}>
                  uptime
                </Txt>
                <Txt variant="small" color={colors.white} style={styles.panelText}>
                  {formatClock(remaining)}
                </Txt>
              </View>
              <View style={styles.apps}>
                {desktopApps.map((a) => (
                  <Pressable key={a.label} accessibilityRole="button" accessibilityLabel={`Open ${a.label}`} onPress={() => openView(a.go)} style={styles.app}>
                    <View style={styles.appIcon}>
                      <Icon name={a.icon} size={26} color={a.tint} />
                    </View>
                    <Txt variant="label" color={colors.white}>
                      {a.label}
                    </Txt>
                  </Pressable>
                ))}
              </View>
              <View style={styles.welcome}>
                <Txt variant="title" color={colors.white}>
                  Welcome to your workspace
                </Txt>
                <Txt variant="small" color="#EFEEFF">
                  Tap an app to begin. Everything here is a safe practice space.
                </Txt>
              </View>
            </View>
          )}
        </View>

        <View style={[styles.pane, view !== 'files' && styles.hidden]}>
          <FilesView fs={lab.fs} onChange={actions.setLabFs} onNotice={toast.show} />
        </View>

        <View style={[styles.pane, view !== 'terminal' && styles.hidden]}>
          <TerminalView fs={lab.fs} cwd={lab.cwd} onFs={actions.setLabFs} onCwd={actions.setLabCwd} suggestions={suggestions} />
        </View>

        <View style={[styles.pane, styles.taskPane, view !== 'task' && styles.hidden]}>
          <ScrollView contentContainerStyle={{ padding: space.lg, gap: space.lg }}>
            {task ? (
              <>
                <TaskCard task={task} />
                <Button label="Check my work" icon="check" variant="accent" onPress={() => router.push('/lab/verify')} />
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Button label="Open Files" variant="light" size="md" onPress={() => openView('files')} style={{ flex: 1 }} />
                  <Button label="Terminal" variant="light" size="md" onPress={() => openView('terminal')} style={{ flex: 1 }} />
                </View>
              </>
            ) : (
              <View style={styles.free}>
                <Icon name="sparkle" size={26} color={colors.orange} />
                <Txt variant="h3" color={colors.white}>
                  Free practice
                </Txt>
                <Txt variant="small" color={colors.subtle}>
                  No task is attached to this session. Try making a folder in Files, or type help in the Terminal.
                </Txt>
                <Button label="Browse lab lessons" variant="light" size="md" onPress={() => router.push({ pathname: '/course/[id]', params: { id: 'linux-basics' } })} />
              </View>
            )}
          </ScrollView>
        </View>

        {full && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Exit full screen"
            onPress={() => setFull(false)}
            style={[styles.collapse, realDesktop && view === 'desktop' ? styles.collapseLow : styles.collapseHigh]}>
            <Icon name="collapse" size={18} color={colors.white} />
          </Pressable>
        )}
      </KeyboardAvoidingView>

      <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, space.md) }]}>
        {tabs.map((t) => {
          const active = view === t.id;
          return (
            <Pressable
              key={t.id}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              onPress={() => openView(t.id)}
              style={[styles.dockItem, active && styles.dockActive]}>
              <Icon name={t.icon} size={20} color={active ? colors.ink : colors.subtle} strokeWidth={2} />
              <Txt variant="small" color={active ? colors.ink : colors.subtle} style={styles.dockLabel}>
                {t.label}
              </Txt>
              {t.id === 'task' && task && !active && <View style={styles.taskDot} />}
            </Pressable>
          );
        })}
      </View>

      <Toast message={toast.message} offset={60} />

      <Modal visible={confirmEnd} transparent animationType="fade" onRequestClose={() => setConfirmEnd(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <View style={styles.dialogIcon}>
              <Icon name="power" size={24} color={colors.red} />
            </View>
            <Txt variant="h2" align="center">
              End this session?
            </Txt>
            <Txt variant="body" color={colors.muted} align="center">
              Your workspace is temporary. Files you created will be cleared when the session ends.
            </Txt>
            <Button label="End session" onPress={end} style={{ alignSelf: 'stretch' }} />
            <Button label="Keep working" variant="secondary" onPress={() => setConfirmEnd(false)} style={{ alignSelf: 'stretch' }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  top: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: space.gutter, paddingVertical: 10 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  live: { width: 7, height: 7, borderRadius: 4, backgroundColor: colors.orange },
  topBtn: { width: 42, height: 42, borderRadius: 21, backgroundColor: colors.graphite, alignItems: 'center', justifyContent: 'center' },
  endBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 42,
    paddingHorizontal: 14,
    borderRadius: 21,
    backgroundColor: '#5A2A26',
  },
  stage: { flex: 1, marginHorizontal: 10, borderRadius: radii.lg, overflow: 'hidden', backgroundColor: colors.graphite },
  stageEdge: { marginHorizontal: 0, borderRadius: 0 },
  pane: { flex: 1 },
  hidden: { display: 'none' },
  behind: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0, zIndex: -1, pointerEvents: 'none' },
  taskPane: { backgroundColor: colors.graphite },
  gate: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, padding: space.xl, backgroundColor: colors.night },
  desktop: { flex: 1, backgroundColor: colors.violet, overflow: 'hidden' },
  panel: {
    height: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    backgroundColor: 'rgba(13,13,15,0.5)',
  },
  panelText: { fontFamily: 'PlusJakartaSans_600SemiBold', fontSize: 11.5 },
  apps: { flexDirection: 'row', gap: 10, padding: 16 },
  app: { alignItems: 'center', gap: 6, width: 80 },
  appIcon: {
    width: 62,
    height: 62,
    borderRadius: 20,
    backgroundColor: 'rgba(30,30,34,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  welcome: {
    position: 'absolute',
    left: 14,
    right: 14,
    bottom: 14,
    padding: 16,
    borderRadius: 20,
    backgroundColor: 'rgba(30,30,34,0.45)',
    gap: 4,
  },
  free: { alignItems: 'flex-start', gap: 8, padding: 18, borderRadius: radii.lg, backgroundColor: colors.slate },
  collapse: {
    position: 'absolute',
    right: 12,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(13,13,15,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  collapseHigh: { top: 12 },
  // Keeps this button off the title bars, where each window has its close button.
  collapseLow: { bottom: 92 },
  dock: { flexDirection: 'row', gap: 6, paddingHorizontal: 10, paddingTop: 10 },
  dockItem: { flex: 1, height: 56, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 2 },
  dockActive: { backgroundColor: colors.orange },
  dockLabel: { fontSize: 11, lineHeight: 13, fontFamily: 'PlusJakartaSans_600SemiBold' },
  taskDot: { position: 'absolute', top: 8, right: '30%', width: 8, height: 8, borderRadius: 4, backgroundColor: colors.orange },
  backdrop: { flex: 1, backgroundColor: 'rgba(13,13,15,0.6)', justifyContent: 'center', padding: space.xl },
  dialog: { backgroundColor: colors.white, borderRadius: radii.xl, padding: space.xl, gap: space.md, alignItems: 'center' },
  dialogIcon: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.redSoft, alignItems: 'center', justifyContent: 'center' },
});
