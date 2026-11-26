import { useLocalSearchParams } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { findIdeLanguage, ideLanguages, type CodeSnippetTemplate } from '@/data/code-snippets';
import { useCodeT, type CodeStringKey } from '@/i18n/code-strings';
import { codeRunnerService } from '@/services';
import { loadSnippets, saveSnippets } from '@/services/local/code-storage';
import { PYTHON_DOWNLOAD_MB } from '@/services/mock/py-sandbox-document';
import { colors, fonts, radii, space, TAB_BAR_HEIGHT } from '@/theme/tokens';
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

export function IdeWorkspace() {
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
  const [naming, setNaming] = useState(false);
  const [newName, setNewName] = useState('');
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

  const createFile = () => {
    const stem = newName.trim().replace(/[^A-Za-z0-9_-]/g, '-').slice(0, 24);
    if (!stem || !files) return;
    const file: CodeSnippet = { id: newId(), languageId, name: `${stem}.${language.extension}`, source: language.template, updatedAt: Date.now() };
    setFiles([...files, file]);
    setActiveId(file.id);
    setNaming(false);
    setNewName('');
    setPanel('code');
    setResult(null);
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

  const bottom = keyboard ? 0 : TAB_BAR_HEIGHT + Math.max(insets.bottom, space.md) + space.sm;
  const practice = codeRunnerService.mode === 'practice';
  const status = result ? STATUS[result.status] : null;

  return (
    <KeyboardAvoidingView style={[styles.root, { paddingTop: insets.top + 4, paddingBottom: bottom }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      {!keyboard && (
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <Txt variant="h2" color={colors.white}>{t('ideTitle')}</Txt>
            <Txt variant="small" color={colors.subtle}>{t('ideSubtitle')}</Txt>
          </View>
          <View style={styles.mode}>
            <View style={[styles.modeDot, { backgroundColor: practice ? colors.orange : '#7DD3A3' }]} />
            <Txt variant="small" color={colors.white} style={styles.modeText}>{t(practice ? 'practiceMode' : 'cloudMode')}</Txt>
          </View>
        </View>
      )}

      {!keyboard && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.stripContent} accessibilityLabel={t('language')}>
          {ideLanguages.map((l) => (
            <Pressable key={l.id} accessibilityRole="button" accessibilityState={{ selected: l.id === languageId }} onPress={() => pickLanguage(l.id)} style={[styles.chip, l.id === languageId && styles.chipOn]}>
              <Txt variant="label" color={l.id === languageId ? colors.ink : colors.white}>{l.name}</Txt>
            </Pressable>
          ))}
        </ScrollView>
      )}

      {!keyboard && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={styles.stripContent}>
          {languageFiles.map((f) => (
            <Pressable key={f.id} accessibilityRole="button" accessibilityState={{ selected: f.id === active?.id }} onPress={() => { setActiveId(f.id); setResult(null); }} style={[styles.file, f.id === active?.id && styles.fileOn]}>
              <Icon name="file" size={13} color={f.id === active?.id ? colors.white : colors.subtle} />
              <Txt variant="small" color={f.id === active?.id ? colors.white : colors.subtle}>{f.name}</Txt>
            </Pressable>
          ))}
          <Pressable accessibilityRole="button" accessibilityLabel={t('newFile')} onPress={() => setNaming(true)} style={styles.fileIcon}>
            <Icon name="plus" size={16} color={colors.white} />
          </Pressable>
          {active && (
            <Pressable accessibilityRole="button" accessibilityLabel={t('delete')} onPress={() => setDeleting(true)} style={styles.fileIcon}>
              <Icon name="close" size={15} color={colors.subtle} />
            </Pressable>
          )}
        </ScrollView>
      )}

      <View style={styles.actions}>
        <View style={styles.segments} accessibilityRole="tablist">
          {(['code', 'input', 'output'] as const).map((p) => (
            <Pressable key={p} accessibilityRole="tab" accessibilityState={{ selected: panel === p }} onPress={() => setPanel(p)} style={[styles.segment, panel === p && styles.segmentOn]}>
              <Txt variant="label" numberOfLines={1} color={panel === p ? colors.ink : colors.subtle}>{t(p)}</Txt>
            </Pressable>
          ))}
        </View>
        <Button label={running ? t('running') : t('run')} icon="play" variant="accent" size="md" loading={running} onPress={() => void run()} style={styles.run} />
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
            {running && <ActivityIndicator color={colors.orange} />}
            {preparing && <Txt variant="small" color={colors.subtle} align="center">{t('preparingPython').replace('{mb}', String(PYTHON_DOWNLOAD_MB))}</Txt>}
            {!running && !result && <Txt variant="small" color={colors.subtle}>{t('outputEmpty')}</Txt>}
            {!running && result && status && (
              <>
                <View style={styles.resultHead}>
                  <Txt variant="label" color={result.simulated ? colors.subtle : status.color} style={{ flex: 1 }}>{result.simulated ? t('practiceMode') : t(status.key)}</Txt>
                  {result.timeMs !== undefined && <Txt variant="small" color={colors.subtle}>{`${t('time')}: ${result.timeMs} ms`}</Txt>}
                  {result.memoryKb !== undefined && <Txt variant="small" color={colors.subtle}>{`${t('memory')}: ${result.memoryKb} KB`}</Txt>}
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
      <Modal visible={naming} transparent animationType="fade" onRequestClose={() => setNaming(false)}>
        <View style={styles.dialogWrap}>
          <View style={styles.dialog}>
            <Txt variant="h2">{t('newFile')}</Txt>
            <TextInput autoFocus value={newName} onChangeText={setNewName} onSubmitEditing={createFile} placeholder={t('fileName')} placeholderTextColor={colors.subtle} autoCapitalize="none" autoCorrect={false} spellCheck={false} maxLength={24} accessibilityLabel={t('fileName')} style={styles.nameInput} />
            <Button label={t('create')} disabled={!newName.trim()} onPress={createFile} />
            <Button label={t('cancel')} variant="secondary" onPress={() => setNaming(false)} />
          </View>
        </View>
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
  header: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.gutter, paddingBottom: space.sm },
  mode: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 30, borderRadius: 15, backgroundColor: colors.graphite },
  modeDot: { width: 7, height: 7, borderRadius: 4 },
  modeText: { fontSize: 11.5 },
  strip: { flexGrow: 0, marginBottom: 6 },
  stripContent: { alignItems: 'center', gap: 5, paddingHorizontal: 10 },
  chip: { height: 36, paddingHorizontal: 13, borderRadius: 18, justifyContent: 'center', backgroundColor: colors.graphite },
  chipOn: { backgroundColor: colors.orange },
  file: { flexDirection: 'row', alignItems: 'center', gap: 5, height: 34, paddingHorizontal: 10, borderRadius: 10 },
  fileOn: { backgroundColor: colors.slate },
  fileIcon: { width: 36, height: 34, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.graphite },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingBottom: 6 },
  segments: { flex: 1, flexDirection: 'row', height: 42, padding: 3, borderRadius: 14, backgroundColor: colors.graphite },
  segment: { flex: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  segmentOn: { backgroundColor: colors.white },
  run: { height: 42, paddingHorizontal: 16 },
  stage: { flex: 1, minHeight: 0, marginHorizontal: 10, borderRadius: radii.md, overflow: 'hidden', backgroundColor: colors.ink },
  pane: { flex: 1, minHeight: 0, backgroundColor: colors.ink },
  behind: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0, zIndex: -1, pointerEvents: 'none' },
  stdin: { flex: 1, padding: space.lg, fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: 'Menlo, Consolas, monospace' }), fontSize: 14, lineHeight: 22, color: colors.surface, textAlignVertical: 'top' },
  output: { gap: space.sm, padding: space.lg },
  resultHead: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  sample: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: radii.sm, backgroundColor: colors.yellowSoft },
  dialogWrap: { flex: 1, justifyContent: 'center', padding: space.xl, backgroundColor: 'rgba(13,13,15,0.6)' },
  dialog: { gap: space.md, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.white },
  nameInput: { height: 50, paddingHorizontal: 14, borderWidth: 1.5, borderColor: colors.hairline, borderRadius: radii.md, fontFamily: fonts.semibold, fontSize: 16, color: colors.ink },
});
