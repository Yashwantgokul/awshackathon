import { router, useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/common/button';
import { Byte } from '@/components/companion/byte';
import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { findIdeLanguage, ideLanguages, type CodeSnippetTemplate } from '@/data/code-snippets';
import { useCodeT, type CodeStringKey } from '@/i18n/code-strings';
import { codeRunnerService } from '@/services';
import { loadSnippets, saveSnippets } from '@/services/local/code-storage';
import { PYTHON_DOWNLOAD_MB } from '@/services/mock/py-sandbox-document';
import { colors, fonts, radii, space } from '@/theme/tokens';
import type { CodeSnippet, RunResult, RunStatus } from '@/types/code-runner';

import { CodeEditor } from './code-editor';
import { CodingKeys, useSoftKeyboardVisible } from './coding-keys';
import type { CodeEditorHandle } from './editor-sync';
import { SnippetSheet } from './snippet-sheet';

type Panel = 'code' | 'input' | 'output';

const STATUS: Record<RunStatus, { key: CodeStringKey; color: string }> = {
  accepted: { key: 'exitOk', color: '#7DD3A3' },
  compile_error: { key: 'exitCompile', color: colors.alert },
  runtime_error: { key: 'exitRuntime', color: colors.alert },
  time_limit: { key: 'exitTime', color: colors.yellow },
  memory_limit: { key: 'exitMemory', color: colors.yellow },
  internal_error: { key: 'exitInternal', color: colors.alert },
};

const newId = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const starterFile = (languageId: string): CodeSnippet => {
  const language = findIdeLanguage(languageId);
  return { id: `main-${language.id}`, languageId: language.id, name: `main.${language.extension}`, source: language.template, updatedAt: Date.now() };
};
const withStarters = (saved: CodeSnippet[]) => [...saved, ...ideLanguages.filter((l) => !saved.some((s) => s.languageId === l.id)).map((l) => starterFile(l.id))];

/** Short, colourful marks for the language picker. */
const LANGUAGE_BADGE: Record<string, { label: string; bg: string; fg: string }> = {
  python: { label: 'Py', bg: colors.yellow, fg: colors.ink },
  c: { label: 'C', bg: colors.lavender, fg: colors.white },
  cpp: { label: 'C++', bg: colors.violetDeep, fg: colors.white },
  java: { label: 'Jv', bg: colors.orange, fg: colors.ink },
  javascript: { label: 'JS', bg: '#F0DB4F', fg: colors.ink },
};
const badgeFor = (id: string) => LANGUAGE_BADGE[id] ?? { label: id.slice(0, 2).toUpperCase(), bg: colors.slate, fg: colors.white };
const cleanStem = (raw: string) => raw.trim().replace(/\.[A-Za-z0-9]+$/, '').replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 24);

export function IdeWorkspace({ standalone = false }: { standalone?: boolean }) {
  const t = useCodeT();
  const insets = useSafeAreaInsets();
  const keyboard = useSoftKeyboardVisible();
  const params = useLocalSearchParams<{ language?: string; code?: string }>();
  const editor = useRef<CodeEditorHandle>(null);
  const appliedPractice = useRef<string | null>(null);
  const [files, setFiles] = useState<CodeSnippet[] | null>(null);
  const [languageId, setLanguageId] = useState(ideLanguages[0].id);
  const [activeId, setActiveId] = useState(`main-${ideLanguages[0].id}`);
  const [panel, setPanel] = useState<Panel>('code');
  const [stdin, setStdin] = useState('');
  const [result, setResult] = useState<RunResult | null>(null);
  const [running, setRunning] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [snippetsOpen, setSnippetsOpen] = useState(false);
  const [languagesOpen, setLanguagesOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let current = true;
    loadSnippets()
      .catch(() => [])
      .then((saved) => {
        if (current) setFiles(withStarters(saved));
      });
    return () => {
      current = false;
    };
  }, []);

  useEffect(() => {
    if (!files) return;
    const timer = setTimeout(() => void saveSnippets(files).catch(() => {}), 400);
    return () => clearTimeout(timer);
  }, [files]);

  // "Practise in IDE" links open here with starter code filled in.
  useEffect(() => {
    if (!files || !params.code) return;
    const marker = `${params.language}:${params.code}`;
    if (appliedPractice.current === marker) return;
    appliedPractice.current = marker;
    const language = findIdeLanguage(params.language ?? ideLanguages[0].id);
    const file: CodeSnippet = { id: newId(), languageId: language.id, name: `practice.${language.extension}`, source: params.code, updatedAt: Date.now() };
    setFiles([...files, file]);
    setLanguageId(language.id);
    setActiveId(file.id);
    setPanel('code');
    setResult(null);
  }, [files, params.code, params.language]);

  const language = findIdeLanguage(languageId);
  const languageFiles = files?.filter((f) => f.languageId === languageId) ?? [];
  const active = languageFiles.find((f) => f.id === activeId) ?? languageFiles[0];

  const onChange = (source: string, fileId: string) => {
    setFiles((list) => list?.map((f) => (f.id === fileId ? { ...f, source, updatedAt: Date.now() } : f)) ?? list);
  };

  const pickLanguage = (id: string) => {
    setLanguagesOpen(false);
    if (id === languageId) return;
    setLanguageId(id);
    const first = files?.find((f) => f.languageId === id);
    if (first) setActiveId(first.id);
    setResult(null);
    setPanel('code');
  };

  const run = async () => {
    if (!active || running) return;
    setRunning(true);
    setPanel('output');
    try {
      if (codeRunnerService.needsPreparing?.(languageId)) {
        setPreparing(true);
        await codeRunnerService.prepare?.(languageId);
        setPreparing(false);
      }
      setResult(await codeRunnerService.run({ languageId, source: active.source, stdin }));
    } catch (error) {
      setResult({ status: 'internal_error', stdout: '', stderr: error instanceof Error ? error.message : 'Could not run.' });
    } finally {
      setPreparing(false);
      setRunning(false);
    }
  };

  /** A free name in this language, like file2.py, so a new file never needs a dialog. */
  const freeStem = (list: CodeSnippet[], languageKey: string, extension: string, base = 'file', ignoreId?: string) => {
    const taken = new Set(list.filter((f) => f.languageId === languageKey && f.id !== ignoreId).map((f) => f.name.toLowerCase()));
    if (!taken.has(`${base}.${extension}`.toLowerCase())) return base;
    for (let n = 2; n < 100; n += 1) if (!taken.has(`${base}${n}.${extension}`.toLowerCase())) return `${base}${n}`;
    return `${base}-${Date.now().toString(36)}`;
  };

  /** New files are named for you and open straight into rename, so you can type a name or just start coding. */
  const createFile = () => {
    if (!files) return;
    const stem = freeStem(files, languageId, language.extension);
    const file: CodeSnippet = { id: newId(), languageId, name: `${stem}.${language.extension}`, source: language.template, updatedAt: Date.now() };
    setFiles([...files, file]);
    setActiveId(file.id);
    setRenamingId(file.id);
    setDraftName(stem);
    setPanel('code');
    setResult(null);
  };

  const startRename = (file: CodeSnippet) => {
    setRenamingId(file.id);
    setDraftName(file.name.replace(/\.[^.]+$/, ''));
  };

  const commitRename = () => {
    const id = renamingId;
    setRenamingId(null);
    if (!id || !files) return;
    const file = files.find((f) => f.id === id);
    if (!file) return;
    const wanted = cleanStem(draftName);
    if (!wanted) return;
    const stem = freeStem(files, file.languageId, findIdeLanguage(file.languageId).extension, wanted, id);
    const name = `${stem}.${findIdeLanguage(file.languageId).extension}`;
    if (name !== file.name) setFiles(files.map((f) => (f.id === id ? { ...f, name, updatedAt: Date.now() } : f)));
  };

  const deleteFile = () => {
    setDeleting(false);
    if (!files || !active) return;
    const rest = files.filter((f) => f.id !== active.id);
    const next = rest.find((f) => f.languageId === languageId) ?? { ...starterFile(languageId), id: newId() };
    setFiles(rest.some((f) => f.id === next.id) ? rest : [...rest, next]);
    setActiveId(next.id);
    setResult(null);
  };

  const insertSnippet = (snippet: CodeSnippetTemplate) => {
    setSnippetsOpen(false);
    const at = snippet.text.indexOf('|');
    const text = snippet.text.replace('|', '');
    editor.current?.insert(text, at < 0 ? 0 : at - text.length);
  };

  const bottom = keyboard ? 0 : Math.max(insets.bottom, space.md);
  const practice = codeRunnerService.mode === 'practice';
  const status = result ? STATUS[result.status] : null;

  return (
    <KeyboardAvoidingView style={[styles.root, { paddingTop: insets.top + 4, paddingBottom: bottom }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      <View style={styles.toolbar}>
        {standalone && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={8}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/labs'))}
            style={styles.back}>
            <Icon name="chevronLeft" size={20} color={colors.white} strokeWidth={2.4} />
          </Pressable>
        )}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${t('language')}: ${language.name}`}
          accessibilityHint={t('chooseLanguage')}
          onPress={() => setLanguagesOpen(true)}
          style={({ pressed }) => [styles.langPill, pressed && { opacity: 0.85 }]}>
          <View style={[styles.badge, { backgroundColor: badgeFor(languageId).bg }]}>
            <Txt variant="label" color={badgeFor(languageId).fg} style={styles.badgeText}>{badgeFor(languageId).label}</Txt>
          </View>
          <Txt variant="label" color={colors.white}>{language.name}</Txt>
          <Icon name="chevronDown" size={16} color={colors.subtle} strokeWidth={2.2} />
        </Pressable>
        <View style={styles.mode} accessible accessibilityLabel={t(practice ? 'practiceMode' : 'cloudMode')}>
          <View style={[styles.modeDot, { backgroundColor: practice ? colors.orange : '#7DD3A3' }]} />
          <Txt variant="small" color={colors.subtle} style={styles.modeText}>{t(practice ? 'modeOffline' : 'modeOnline')}</Txt>
        </View>
        <View style={{ flex: 1 }} />
        <Button label={running ? t('running') : t('run')} icon="play" variant="accent" size="md" loading={running} onPress={() => void run()} style={styles.run} />
      </View>

      {!keyboard && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.stripContent} keyboardShouldPersistTaps="handled">
          {languageFiles.map((f) => {
            const on = f.id === active?.id;
            const renaming = renamingId === f.id;
            return (
              <View key={f.id} style={[styles.file, on && styles.fileOn]}>
                {renaming ? (
                  <View style={styles.renameRow}>
                    <TextInput
                      autoFocus
                      selectTextOnFocus
                      value={draftName}
                      onChangeText={setDraftName}
                      onSubmitEditing={commitRename}
                      onBlur={commitRename}
                      autoCapitalize="none"
                      autoCorrect={false}
                      spellCheck={false}
                      maxLength={24}
                      returnKeyType="done"
                      accessibilityLabel={t('fileName')}
                      style={styles.renameInput}
                    />
                    <Txt variant="small" color={colors.subtle}>{`.${findIdeLanguage(f.languageId).extension}`}</Txt>
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    accessibilityHint={on ? t('renameFile') : undefined}
                    onPress={() => (on ? startRename(f) : (setActiveId(f.id), setResult(null)))}
                    style={styles.fileMain}>
                    <Icon name="file" size={13} color={on ? colors.white : colors.subtle} />
                    <Txt variant="small" color={on ? colors.white : colors.subtle} style={{ fontFamily: fonts.semibold }}>{f.name}</Txt>
                    {on && <Icon name="edit" size={12} color={colors.subtle} strokeWidth={2.2} />}
                  </Pressable>
                )}
                {on && !renaming && (
                  <Pressable accessibilityRole="button" accessibilityLabel={t('delete')} hitSlop={8} onPress={() => setDeleting(true)} style={styles.fileClose}>
                    <Icon name="close" size={13} color={colors.subtle} strokeWidth={2.4} />
                  </Pressable>
                )}
              </View>
            );
          })}
          <Pressable accessibilityRole="button" accessibilityLabel={t('newFile')} onPress={createFile} style={styles.newFile}>
            <Icon name="plus" size={16} color={colors.white} strokeWidth={2.4} />
          </Pressable>
        </ScrollView>
      )}

      <View style={styles.segmentsRow}>
        <View style={styles.segments} accessibilityRole="tablist">
          {(['code', 'input', 'output'] as const).map((p) => (
            <Pressable key={p} accessibilityRole="tab" accessibilityState={{ selected: panel === p }} onPress={() => setPanel(p)} style={[styles.segment, panel === p && styles.segmentOn]}>
              <Txt variant="label" numberOfLines={1} color={panel === p ? colors.ink : colors.subtle}>{t(p)}</Txt>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.stage}>
        <View style={[styles.pane, panel !== 'code' && styles.behind]}>
          {files && active ? (
            <CodeEditor ref={editor} documentKey={active.id} value={active.source} language={language.editor} label={`${language.name} code`} onChange={onChange} />
          ) : (
            <View style={styles.center}><ActivityIndicator size="large" color={colors.orange} /></View>
          )}
          {panel === 'code' && <CodingKeys set="ide" editor={editor} onSnippets={() => setSnippetsOpen(true)} />}
        </View>
        {panel === 'input' && (
          <View style={styles.pane}>
            <TextInput
              multiline
              value={stdin}
              onChangeText={setStdin}
              placeholder={t('inputHint')}
              placeholderTextColor={colors.subtle}
              autoCapitalize="none"
              autoCorrect={false}
              spellCheck={false}
              accessibilityLabel={t('input')}
              style={styles.stdin}
            />
          </View>
        )}
        {panel === 'output' && (
          <ScrollView style={styles.pane} contentContainerStyle={styles.output}>
            {running && (
              <View style={styles.buddy}>
                <Byte size={112} pose="point" mood="thinking" talking />
                <Txt variant="label" color={colors.white}>{preparing ? t('preparingPython').replace('{mb}', String(PYTHON_DOWNLOAD_MB)) : t('runThinking')}</Txt>
                <ActivityIndicator color={colors.orange} />
              </View>
            )}
            {!running && !result && (
              <View style={styles.buddy}>
                <Byte size={128} pose="wave" mood="happy" />
                <Txt variant="body" color={colors.subtle} align="center" style={{ maxWidth: 260 }}>{t('runHint')}</Txt>
              </View>
            )}
            {!running && result && status && (
              <>
                <View style={[styles.verdict, { borderColor: result.status === 'accepted' ? '#7DD3A3' : colors.slate }]}>
                  <Byte size={68} pose={result.status === 'accepted' ? 'cheer' : 'idle'} mood={result.status === 'accepted' ? 'excited' : 'surprised'} />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Txt variant="label" color={result.simulated ? colors.subtle : status.color}>{result.simulated ? t('practiceMode') : t(status.key)}</Txt>
                    <Txt variant="small" color={colors.subtle}>{result.status === 'accepted' ? t('runWorked') : t('runOops')}</Txt>
                    {(result.timeMs !== undefined || result.memoryKb !== undefined) && (
                      <Txt variant="small" color={colors.subtle}>
                        {[result.timeMs !== undefined ? `${t('time')}: ${result.timeMs} ms` : '', result.memoryKb !== undefined ? `${t('memory')}: ${result.memoryKb} KB` : ''].filter(Boolean).join('  ·  ')}
                      </Txt>
                    )}
                  </View>
                </View>
                {result.simulated && (
                  <View style={styles.sample}>
                    <Icon name="info" size={16} color={colors.ink} />
                    <Txt variant="small" style={{ flex: 1 }}>{t('sampleOutput')}</Txt>
                  </View>
                )}
                {!!result.compileOutput && <Txt variant="mono" color={colors.alert} selectable>{result.compileOutput}</Txt>}
                {!!result.stdout && <Txt variant="mono" color={colors.surface} selectable>{result.stdout}</Txt>}
                {!!result.stderr && <Txt variant="mono" color={result.simulated ? colors.orangeSoft : colors.alert} selectable>{result.stderr}</Txt>}
              </>
            )}
          </ScrollView>
        )}
      </View>

      <SnippetSheet visible={snippetsOpen} snippets={language.snippets} onPick={insertSnippet} onClose={() => setSnippetsOpen(false)} />
      <Modal visible={languagesOpen} transparent animationType="fade" onRequestClose={() => setLanguagesOpen(false)}>
        <Pressable style={styles.sheetWrap} onPress={() => setLanguagesOpen(false)} accessibilityLabel={t('close')}>
          <Pressable style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, space.lg) }]} onPress={() => {}}>
            <View style={styles.grabber} />
            <Txt variant="h3" color={colors.white} style={{ marginBottom: space.sm }}>{t('chooseLanguage')}</Txt>
            {ideLanguages.map((l) => {
              const b = badgeFor(l.id);
              const selected = l.id === languageId;
              return (
                <Pressable key={l.id} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => pickLanguage(l.id)} style={({ pressed }) => [styles.langRow, selected && styles.langRowOn, pressed && { opacity: 0.85 }]}>
                  <View style={[styles.badge, styles.badgeLg, { backgroundColor: b.bg }]}>
                    <Txt variant="label" color={b.fg} style={styles.badgeText}>{b.label}</Txt>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Txt variant="bodyStrong" color={colors.white}>{l.name}</Txt>
                    <Txt variant="small" color={colors.subtle}>{`.${l.extension}`}</Txt>
                  </View>
                  {selected && <Icon name="check" size={20} color={colors.orange} strokeWidth={2.6} />}
                </Pressable>
              );
            })}
          </Pressable>
        </Pressable>
      </Modal>
      <Modal visible={deleting} transparent animationType="fade" onRequestClose={() => setDeleting(false)}>
        <View style={styles.dialogWrap}>
          <View style={styles.dialog}>
            <Txt variant="h2" align="center">{active?.name ?? ''}</Txt>
            <Txt variant="body" color={colors.muted} align="center">{t('deleteFile')}</Txt>
            <Button label={t('delete')} onPress={deleteFile} />
            <Button label={t('cancel')} variant="secondary" onPress={() => setDeleting(false)} />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  toolbar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 10, paddingBottom: 8 },
  back: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.graphite },
  langPill: { flexDirection: 'row', alignItems: 'center', gap: 8, height: 44, paddingLeft: 6, paddingRight: 12, borderRadius: 22, backgroundColor: colors.graphite },
  badge: { minWidth: 32, height: 32, paddingHorizontal: 6, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  badgeLg: { width: 44, height: 44, borderRadius: 14 },
  badgeText: { fontSize: 12.5 },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 30, paddingHorizontal: 10, borderRadius: 15, backgroundColor: colors.charcoal },
  modeDot: { width: 7, height: 7, borderRadius: 4 },
  modeText: { fontSize: 11.5 },
  run: { height: 44, paddingHorizontal: 18 },
  strip: { flexGrow: 0, marginBottom: 8 },
  stripContent: { alignItems: 'center', gap: 6, paddingHorizontal: 10 },
  file: { flexDirection: 'row', alignItems: 'center', height: 38, paddingLeft: 11, paddingRight: 6, borderRadius: 12, backgroundColor: colors.charcoal },
  fileOn: { backgroundColor: colors.slate },
  fileMain: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 38, paddingRight: 6 },
  fileClose: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  renameRow: { flexDirection: 'row', alignItems: 'center', height: 38, paddingRight: 6 },
  renameInput: { minWidth: 70, maxWidth: 140, height: 30, paddingHorizontal: 8, borderRadius: 8, backgroundColor: colors.night, color: colors.white, fontFamily: fonts.semibold, fontSize: 13 },
  newFile: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.graphite },
  segmentsRow: { paddingHorizontal: 10, paddingBottom: 8 },
  segments: { flexDirection: 'row', height: 42, padding: 3, borderRadius: 14, backgroundColor: colors.graphite },
  segment: { flex: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  segmentOn: { backgroundColor: colors.white },
  stage: { flex: 1, minHeight: 0, marginHorizontal: 10, borderRadius: radii.md, overflow: 'hidden', backgroundColor: colors.ink },
  pane: { flex: 1, minHeight: 0, backgroundColor: colors.ink },
  behind: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0, zIndex: -1, pointerEvents: 'none' },
  stdin: { flex: 1, padding: space.lg, fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'Menlo, Consolas, monospace' }), fontSize: 14, lineHeight: 22, color: colors.surface, textAlignVertical: 'top' },
  output: { gap: space.md, padding: space.lg, flexGrow: 1 },
  buddy: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.sm, paddingVertical: space.xl },
  verdict: { flexDirection: 'row', alignItems: 'center', gap: space.sm, padding: 10, borderRadius: radii.lg, borderWidth: 1.5, backgroundColor: colors.charcoal },
  sheetWrap: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(13,13,15,0.6)' },
  sheet: { gap: 8, paddingHorizontal: space.lg, paddingTop: 10, borderTopLeftRadius: 28, borderTopRightRadius: 28, backgroundColor: colors.charcoal },
  grabber: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, backgroundColor: colors.slate, marginBottom: 10 },
  langRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 10, borderRadius: 18, backgroundColor: colors.graphite },
  langRowOn: { backgroundColor: colors.slate },
  sample: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: radii.sm, backgroundColor: colors.yellowSoft },
  dialogWrap: { flex: 1, justifyContent: 'center', padding: space.xl, backgroundColor: 'rgba(13,13,15,0.6)' },
  dialog: { gap: space.md, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.white },
});
