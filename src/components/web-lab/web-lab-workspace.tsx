import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CodeEditor } from '@/components/code/code-editor';
import { CodingKeys, useSoftKeyboardVisible } from '@/components/code/coding-keys';
import type { CodeEditorHandle } from '@/components/code/editor-sync';
import { SnippetSheet, type SheetAction } from '@/components/code/snippet-sheet';
import { Button } from '@/components/common/button';
import { goBack } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Toast, useToast } from '@/components/common/toast';
import { Txt } from '@/components/common/txt';
import { webSnippets, type CodeSnippetTemplate } from '@/data/code-snippets';
import { webLabSteps } from '@/data/web-lab-steps';
import { useCodeT } from '@/i18n/code-strings';
import { addAsset, loadAssets, loadProject, markStepCompleted, saveProject } from '@/services/local/code-storage';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { EditorDiagnostic, EditorLanguage, EditorTheme } from '@/types/editor';
import type { CheckResult, ConsoleEntry, PreviewDevice, PreviewMessage, WebAsset, WebCheck, WebFileName, WebLabStep, WebProject } from '@/types/web-lab';
import { explainError, lintHtml } from '@/utils/web-diagnostics';
import { buildPreview } from '@/utils/web-preview';

import { ConsoleDrawer } from './console-drawer';
import { DeploySheet } from './deploy-sheet';
import { PreviewFrame } from './preview-frame';

type Tab = WebFileName | 'preview';
type SaveState = 'saved' | 'saving' | 'failed';

const FILE_TABS: { id: WebFileName; label: string; language: EditorLanguage }[] = [
  { id: 'index.html', label: 'HTML', language: 'html' },
  { id: 'style.css', label: 'CSS', language: 'css' },
  { id: 'script.js', label: 'JS', language: 'javascript' },
];

// With the editor's own 120 ms delay, the preview refreshes within 500 ms.
const PREVIEW_DELAY_MS = 250;
const CHECK_TIMEOUT_MS = 5000;
const STEP_XP = 50;
const MAX_IMAGE_WIDTH = 1600;
const MAX_CONSOLE = 200;

const newNonce = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;

let consoleId = 0;

export function WebLabWorkspace({ step }: { step: WebLabStep }) {
  const t = useCodeT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 768;
  const { state, actions } = useAppStore();
  const language = state.language;
  const toast = useToast();
  const keyboard = useSoftKeyboardVisible();
  const editor = useRef<CodeEditorHandle>(null);

  const [project, setProject] = useState<WebProject | null>(null);
  const [assets, setAssets] = useState<WebAsset[]>([]);
  const [tab, setTab] = useState<Tab>('index.html');
  const [file, setFile] = useState<WebFileName>('index.html');
  const [revision, setRevision] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>('saved');
  const [preview, setPreview] = useState({ doc: '', nonce: '' });
  const [device, setDevice] = useState<PreviewDevice>('phone');
  const [entries, setEntries] = useState<ConsoleEntry[]>([]);
  const [jsDiagnostics, setJsDiagnostics] = useState<EditorDiagnostic[]>([]);
  const [results, setResults] = useState<CheckResult[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [taskOpen, setTaskOpen] = useState(true);
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [snippetsOpen, setSnippetsOpen] = useState(false);
  const [deployOpen, setDeployOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [theme, setTheme] = useState<EditorTheme>('dark');
  const checkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let current = true;
    void Promise.all([loadProject(step.id).catch(() => null), loadAssets(step.id).catch(() => [])]).then(([saved, images]) => {
      if (!current) return;
      setAssets(images);
      setProject(saved ?? { id: step.id, title: step.title.en, lessonId: step.lessonId, files: { ...step.starter }, updatedAt: Date.now() });
    });
    return () => {
      current = false;
    };
  }, [step]);

  const render = useCallback((next: WebProject, images: WebAsset[], checks: WebCheck[] = []) => {
    const nonce = newNonce();
    setEntries([]);
    setJsDiagnostics([]);
    setPreview({ doc: buildPreview(next.files, images, nonce, checks), nonce });
  }, []);

  // Preview and save shortly after the student stops typing.
  useEffect(() => {
    if (!project) return;
    const timer = setTimeout(() => {
      render(project, assets);
      saveProject(project)
        .then(() => setSaveState('saved'))
        .catch(() => setSaveState('failed'));
    }, PREVIEW_DELAY_MS);
    return () => clearTimeout(timer);
  }, [project, assets, render]);

  useEffect(() => () => {
    if (checkTimer.current) clearTimeout(checkTimer.current);
  }, []);

  const finishChecks = useCallback(
    (checkResults: CheckResult[]) => {
      if (checkTimer.current) clearTimeout(checkTimer.current);
      setChecking(false);
      setResults(checkResults);
      setTaskOpen(true);
      if (checkResults.length === step.checks.length && checkResults.every((r) => r.passed)) {
        void markStepCompleted(step.id).catch(() => {});
        if (!state.completed.includes(step.lessonId)) actions.completeLesson(step.lessonId, STEP_XP);
      }
    },
    [actions, state.completed, step],
  );

  const onPreviewMessage = useCallback(
    (message: PreviewMessage) => {
      if (message.type === 'check-results') {
        finishChecks(message.results);
        return;
      }
      consoleId += 1;
      const id = consoleId;
      const entry: ConsoleEntry =
        message.type === 'console'
          ? { id, level: message.level, text: message.text }
          : { id, level: 'error', text: message.message, friendly: explainError(message.message, language), file: message.file, line: message.line };
      setEntries((list) => [...list, entry].slice(-MAX_CONSOLE));
      if (message.type === 'error' && message.file === 'script.js' && message.line) {
        const { line } = message;
        setJsDiagnostics((items) => [...items, { line, severity: 'error', message: entry.friendly ?? message.message }]);
      }
    },
    [finishChecks, language],
  );

  const htmlDiagnostics = useMemo(() => (project ? lintHtml(project.files['index.html'], language) : []), [project, language]);
  const diagnostics = file === 'index.html' ? htmlDiagnostics : file === 'script.js' ? jsDiagnostics : undefined;
  const errorCount = entries.filter((e) => e.level === 'error').length + htmlDiagnostics.length;
  const passed = !!results && results.length === step.checks.length && results.every((r) => r.passed);
  const stepDone = passed || state.completed.includes(step.lessonId);
  const nextStep = webLabSteps.find((s) => s.number === step.number + 1);
  const firstFailed = results ? step.checks.find((check) => !results.find((r) => r.id === check.id)?.passed) : undefined;

  const onChange = useCallback(
    (value: string, documentKey: string) => {
      const [name, fileRevision] = documentKey.split(':');
      // Typing flushed from before "Start again" must not overwrite the starter code.
      if (fileRevision !== String(revision)) return;
      setSaveState('saving');
      setProject((current) => (current ? { ...current, updatedAt: Date.now(), files: { ...current.files, [name as WebFileName]: value } } : current));
    },
    [revision],
  );

  const openTab = (next: Tab) => {
    setTab(next);
    if (next !== 'preview') setFile(next);
  };

  const runNow = () => {
    if (project) render(project, assets);
  };

  const runChecks = () => {
    if (!project || checking) return;
    setChecking(true);
    setResults(null);
    render(project, assets, step.checks);
    if (checkTimer.current) clearTimeout(checkTimer.current);
    checkTimer.current = setTimeout(() => finishChecks(step.checks.map((check) => ({ id: check.id, passed: false }))), CHECK_TIMEOUT_MS);
  };

  const resetCode = () => {
    setConfirmReset(false);
    setResults(null);
    setProject((current) => (current ? { ...current, updatedAt: Date.now(), files: { ...step.starter } } : current));
    setRevision((n) => n + 1);
  };

  const insertSnippet = (snippet: CodeSnippetTemplate) => {
    setSnippetsOpen(false);
    const at = snippet.text.indexOf('|');
    const text = snippet.text.replace('|', '');
    editor.current?.insert(text, at < 0 ? 0 : at - text.length);
  };

  const addImage = async (source: 'gallery' | 'camera') => {
    setSnippetsOpen(false);
    try {
      if (source === 'camera' && Platform.OS !== 'web') {
        const permission = await ImagePicker.requestCameraPermissionsAsync();
        if (!permission.granted) {
          toast.show(t('permissionNeeded'));
          return;
        }
      }
      const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 1 };
      const picked = source === 'camera' ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
      if (picked.canceled || !picked.assets[0]) return;
      const image = picked.assets[0];
      const context = ImageManipulator.ImageManipulator.manipulate(image.uri);
      if (image.width > MAX_IMAGE_WIDTH) context.resize({ width: MAX_IMAGE_WIDTH });
      const rendered = await context.renderAsync();
      const saved = await rendered.saveAsync({ format: ImageManipulator.SaveFormat.JPEG, compress: 0.75, base64: true });
      if (!saved.base64) throw new Error('No image data');
      const name = `photo-${assets.length + 1}.jpg`;
      const next = await addAsset(step.id, { name, base64: saved.base64 });
      if (!next) {
        toast.show(t('imageTooLarge'));
        return;
      }
      setAssets(next);
      const tag = `<img src="${name}" alt="">`;
      editor.current?.insert(tag, -2);
      toast.show(t('imageAdded'));
    } catch {
      toast.show(t('imageFailed'));
    }
  };

  if (!project) {
    return (
      <View style={[styles.root, styles.center]}>
        <ActivityIndicator size="large" color={colors.orange} />
        <Txt variant="bodyStrong" color={colors.white}>{t('loading')}</Txt>
      </View>
    );
  }

  const fileInfo = FILE_TABS.find((f) => f.id === file) ?? FILE_TABS[0];
  const sheetActions: SheetAction[] =
    file === 'index.html'
      ? [
          { icon: 'folderPlus', label: t('fromGallery'), onPress: () => void addImage('gallery') },
          ...(Platform.OS === 'web' ? [] : [{ icon: 'monitor' as const, label: t('fromCamera'), onPress: () => void addImage('camera') }]),
        ]
      : [];
  const showEditor = wide || tab !== 'preview';
  const showPreview = wide || tab === 'preview';

  return (
    <KeyboardAvoidingView style={[styles.root, { paddingTop: insets.top }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel={t('back')} onPress={() => goBack('/learn')} style={styles.iconButton}>
          <Icon name="chevronLeft" size={20} color={colors.white} />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Txt variant="title" color={colors.white} numberOfLines={1}>{`${step.number}. ${step.title[language]}`}</Txt>
          <Txt variant="small" color={saveState === 'failed' ? colors.alert : colors.subtle} numberOfLines={1} style={{ fontSize: 11 }}>
            {t(saveState === 'saved' ? 'saved' : saveState === 'saving' ? 'saving' : 'saveFailed')}
          </Txt>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={theme === 'dark' ? 'Use light editor' : 'Use dark editor'}
          onPress={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          style={styles.iconButton}>
          <Icon name="moon" size={18} color={colors.white} />
        </Pressable>
        <Pressable accessibilityRole="button" onPress={() => setDeployOpen(true)} style={styles.deploy}>
          <Icon name="cloud" size={16} color={colors.ink} />
          <Txt variant="label">{t('deploy')}</Txt>
        </Pressable>
      </View>

      {!keyboard && (
        <View style={styles.task}>
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: taskOpen }} onPress={() => setTaskOpen(!taskOpen)} style={styles.taskHead}>
            <Icon name={stepDone ? 'check' : 'target'} size={16} color={stepDone ? '#7DD3A3' : colors.orange} />
            <Txt variant="label" color={colors.white} style={{ flex: 1 }} numberOfLines={taskOpen ? undefined : 1}>{step.goal[language]}</Txt>
            <Icon name="chevronDown" size={16} color={colors.subtle} />
          </Pressable>
          {taskOpen && (
            <ScrollView style={{ maxHeight: 150 }} contentContainerStyle={styles.checks}>
              {step.checks.map((check) => {
                const result = results?.find((r) => r.id === check.id);
                return (
                  <View key={check.id} style={styles.check}>
                    <View style={[styles.mark, result && { backgroundColor: result.passed ? colors.green : colors.red }]}>
                      {result && <Icon name={result.passed ? 'check' : 'close'} size={11} color={colors.white} strokeWidth={3} />}
                    </View>
                    <Txt variant="small" color={colors.white} style={{ flex: 1 }}>{check.label[language]}</Txt>
                  </View>
                );
              })}
              {results && !passed && firstFailed && <Txt variant="small" color={colors.orangeSoft}>{firstFailed.hint[language]}</Txt>}
              {passed && (
                <View style={styles.passed}>
                  <Txt variant="label" color="#7DD3A3" style={{ flex: 1 }}>{`${t('allPassed')} ${t('stepDone')}`}</Txt>
                  {nextStep && (
                    <Pressable
                      accessibilityRole="button"
                      onPress={() => router.replace({ pathname: '/web-lab/[projectId]', params: { projectId: nextStep.id } })}
                      style={styles.next}>
                      <Txt variant="label">{t('nextStep')}</Txt>
                      <Icon name="arrowRight" size={15} color={colors.ink} />
                    </Pressable>
                  )}
                </View>
              )}
            </ScrollView>
          )}
        </View>
      )}

      <View style={styles.tabs} accessibilityRole="tablist">
        {FILE_TABS.map((f) => (
          <Pressable key={f.id} accessibilityRole="tab" accessibilityState={{ selected: tab === f.id || (wide && file === f.id) }} onPress={() => openTab(f.id)} style={[styles.tab, (tab === f.id || (wide && file === f.id)) && styles.tabOn]}>
            <Txt variant="label" color={tab === f.id || (wide && file === f.id) ? colors.ink : colors.subtle}>{f.label}</Txt>
          </Pressable>
        ))}
        {!wide && (
          <Pressable accessibilityRole="tab" accessibilityState={{ selected: tab === 'preview' }} onPress={() => openTab('preview')} style={[styles.tab, tab === 'preview' && styles.tabOn]}>
            <Txt variant="label" color={tab === 'preview' ? colors.ink : colors.subtle}>{t('preview')}</Txt>
          </Pressable>
        )}
      </View>

      <View style={[styles.stage, wide && { flexDirection: 'row' }]}>
        <View style={[styles.pane, !showEditor && styles.behind]}>
          <CodeEditor
            ref={editor}
            documentKey={`${file}:${revision}`}
            value={project.files[file]}
            language={fileInfo.language}
            theme={theme}
            diagnostics={diagnostics}
            label={`${fileInfo.label} code`}
            onChange={onChange}
          />
          {showEditor && <CodingKeys set="web" editor={editor} onSnippets={() => setSnippetsOpen(true)} />}
        </View>
        <View style={[styles.pane, !showPreview && styles.behind]}>
          {showPreview && (
            <View style={styles.previewBar}>
              {wide ? (
                <View style={styles.deviceToggle} accessibilityRole="radiogroup" accessibilityLabel={t('deviceView')}>
                  <Pressable accessibilityRole="radio" accessibilityLabel={t('phoneWidth')} accessibilityState={{ checked: device === 'phone' }} onPress={() => setDevice('phone')} style={[styles.deviceBtn, device === 'phone' && styles.chipOn]}>
                    <Icon name="phone" size={16} color={device === 'phone' ? colors.ink : colors.subtle} />
                  </Pressable>
                  <Pressable accessibilityRole="radio" accessibilityLabel={t('desktopWidth')} accessibilityState={{ checked: device === 'desktop' }} onPress={() => setDevice('desktop')} style={[styles.deviceBtn, device === 'desktop' && styles.chipOn]}>
                    <Icon name="monitor" size={16} color={device === 'desktop' ? colors.ink : colors.subtle} />
                  </Pressable>
                </View>
              ) : (
                <Txt variant="label" color={colors.white} style={{ paddingLeft: 8 }}>{t('preview')}</Txt>
              )}
              <View style={{ flex: 1 }} />
              <Pressable accessibilityRole="button" onPress={runNow} style={styles.run}>
                <Icon name="play" size={13} color={colors.ink} />
                <Txt variant="label">{t('run')}</Txt>
              </Pressable>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <PreviewFrame doc={preview.doc} nonce={preview.nonce} device={wide ? device : 'phone'} onMessage={onPreviewMessage} />
          </View>
        </View>
        {consoleOpen && <ConsoleDrawer entries={entries} onClear={() => setEntries([])} onClose={() => setConsoleOpen(false)} />}
      </View>

      {!keyboard && (
        <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={errorCount > 0 ? `${t('console')}: ${errorCount}` : t('console')}
            accessibilityState={{ expanded: consoleOpen }}
            onPress={() => setConsoleOpen(!consoleOpen)}
            style={[styles.consoleButton, errorCount > 0 && styles.consoleError]}>
            <Icon name="terminal" size={17} color={colors.white} />
            <Txt variant="label" color={colors.white}>{t('console')}</Txt>
            {errorCount > 0 && (
              <View style={styles.badge}>
                <Txt variant="small" color={colors.white} style={styles.badgeText}>{errorCount}</Txt>
              </View>
            )}
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={t('resetCode')} onPress={() => setConfirmReset(true)} style={styles.iconButton}>
            <Icon name="refresh" size={18} color={colors.white} />
          </Pressable>
          <Button label={checking ? t('checking') : t('checkWork')} icon="check" variant="accent" size="md" loading={checking} onPress={runChecks} style={{ flex: 1 }} />
        </View>
      )}

      <SnippetSheet visible={snippetsOpen} snippets={webSnippets[file]} actions={sheetActions} onPick={insertSnippet} onClose={() => setSnippetsOpen(false)} />
      <DeploySheet
        visible={deployOpen}
        files={project.files}
        assets={assets}
        onClose={() => setDeployOpen(false)}
        onMySites={() => {
          setDeployOpen(false);
          router.push('/web-lab/sites');
        }}
      />
      <Modal visible={confirmReset} transparent animationType="fade" onRequestClose={() => setConfirmReset(false)}>
        <View style={styles.dialogWrap}>
          <View style={styles.dialog}>
            <Txt variant="h2" align="center">{t('resetCode')}</Txt>
            <Txt variant="body" color={colors.muted} align="center">{t('resetConfirm')}</Txt>
            <Button label={t('reset')} onPress={resetCode} />
            <Button label={t('cancel')} variant="secondary" onPress={() => setConfirmReset(false)} />
          </View>
        </View>
      </Modal>
      <Toast message={toast.message} offset={52} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  center: { alignItems: 'center', justifyContent: 'center', gap: space.md },
  header: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, height: 52 },
  iconButton: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.graphite },
  deploy: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 14, borderRadius: 21, backgroundColor: colors.orange },
  task: { marginHorizontal: 8, marginBottom: 6, paddingHorizontal: 12, paddingVertical: 8, borderRadius: radii.md, backgroundColor: colors.graphite, gap: 6 },
  taskHead: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, minHeight: 24 },
  checks: { gap: 5 },
  check: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  mark: { width: 18, height: 18, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.slate },
  passed: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 2 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 36, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.orange },
  tabs: { flexDirection: 'row', gap: 4, paddingHorizontal: 8, paddingBottom: 6 },
  tab: { flex: 1, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.graphite },
  tabOn: { backgroundColor: colors.orange },
  stage: { flex: 1, minHeight: 0 },
  pane: { flex: 1, minWidth: 0, minHeight: 0, overflow: 'hidden', backgroundColor: colors.ink },
  // Stays laid out, so the preview keeps its real size for layout and style checks.
  behind: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0, zIndex: -1, pointerEvents: 'none' },
  previewBar: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: 5, backgroundColor: colors.graphite },
  deviceToggle: { flexDirection: 'row', padding: 3, borderRadius: 20, backgroundColor: colors.charcoal },
  deviceBtn: { width: 40, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  chipOn: { backgroundColor: colors.white },
  run: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 34, paddingHorizontal: 12, borderRadius: 17, backgroundColor: colors.orange },
  footer: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingTop: 6 },
  consoleButton: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 42, paddingHorizontal: 12, borderRadius: 21, backgroundColor: colors.graphite },
  consoleError: { backgroundColor: '#4A2422' },
  badge: { minWidth: 18, height: 18, paddingHorizontal: 4, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.red },
  badgeText: { fontSize: 10.5, lineHeight: 13 },
  dialogWrap: { flex: 1, justifyContent: 'center', padding: space.xl, backgroundColor: 'rgba(13,13,15,0.6)' },
  dialog: { gap: space.md, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.white },
});
