import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, TextInput, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { CodeEditor } from '@/components/code/code-editor';
import { CodingKeys, useSoftKeyboardVisible } from '@/components/code/coding-keys';
import type { CodeEditorHandle } from '@/components/code/editor-sync';
import { SnippetSheet } from '@/components/code/snippet-sheet';
import { Byte } from '@/components/companion/byte';
import { Button, CircleButton } from '@/components/common/button';
import { goBack } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { PixelConfetti } from '@/components/game/rewards';
import { findIdeLanguage } from '@/data/code-snippets';
import { dailyPool, exampleFrames } from '@/data/dsa';
import { useDsaT, type DsaStringKey } from '@/i18n/dsa-strings';
import { codeRunnerService, dsaPathService, judgeService } from '@/services';
import { dsaStore, useDsaProgress } from '@/services/mock/dsaProgressStore';
import { PYTHON_DOWNLOAD_MB } from '@/services/mock/py-sandbox-document';
import { useAppStore } from '@/state/app-store';
import { colors, fonts, radii, space } from '@/theme/tokens';
import type { DsaLanguage, DsaProblem, DsaReward, TestResult, TestStatus, Verdict, VerdictStatus } from '@/types/dsa';
import { nextAfterProblem } from '@/utils/dsa-nav';
import { dailyProblemId, HINT_COSTS } from '@/utils/dsa-rules';

import { CodeBlock } from './code-block';
import { FramePlayer } from './frame-player';
import { useDailyProblem } from './quest-card';
import { RewardStats } from './reward-card';
import { EnergyPill, GemPill, useEnergy } from './wallet';

type Panel = 'problem' | 'code' | 'tests' | 'result';

const LANGUAGES: { id: DsaLanguage; name: string }[] = [
  { id: 'javascript', name: 'JavaScript' },
  { id: 'python', name: 'Python' },
];
const GOOD = '#7DD3A3';
const DIFFICULTY = { easy: GOOD, medium: colors.yellow, hard: colors.alert } as const;

const VERDICT: Record<VerdictStatus, { key: DsaStringKey; color: string }> = {
  accepted: { key: 'accepted', color: GOOD },
  wrong_answer: { key: 'wrongAnswer', color: colors.alert },
  time_limit: { key: 'timeLimit', color: colors.yellow },
  runtime_error: { key: 'runtimeError', color: colors.alert },
  compile_error: { key: 'compileError', color: colors.alert },
  internal_error: { key: 'internalError', color: colors.alert },
};

const TEST_LOOK: Record<TestStatus, { key: DsaStringKey; color: string }> = {
  passed: { key: 'accepted', color: GOOD },
  ran: { key: 'output', color: colors.lilac },
  wrong_answer: { key: 'wrongAnswer', color: colors.alert },
  runtime_error: { key: 'runtimeError', color: colors.alert },
  time_limit: { key: 'timeLimit', color: colors.yellow },
  compile_error: { key: 'compileError', color: colors.alert },
  not_run: { key: 'internalError', color: colors.subtle },
};

const showValue = (value: unknown) => JSON.stringify(value);
const showArgs = (args: unknown[]) => args.map(showValue).join(', ');

function Mono({ label, value, color = colors.surface }: { label: string; value: string; color?: string }) {
  return (
    <View style={styles.monoBlock}>
      <Txt variant="kicker" color={colors.subtle}>{label.toUpperCase()}</Txt>
      <Txt variant="mono" color={color} selectable>{value}</Txt>
    </View>
  );
}

function TestRow({ test, index }: { test: TestResult; index: number }) {
  const t = useDsaT();
  const look = TEST_LOOK[test.status];
  return (
    <View style={styles.card} accessible accessibilityLabel={`${t('example')} ${index + 1}: ${t(look.key)}`}>
      <View style={styles.rowBetween}>
        <View style={styles.inline}>
          <Icon name={test.status === 'passed' ? 'check' : test.status === 'ran' ? 'play' : 'close'} size={15} color={look.color} strokeWidth={2.4} />
          <Txt variant="label" color={look.color}>{test.scope === 'custom' ? `${t('customTests')} · ${t(look.key)}` : `${t('example')} ${index + 1} · ${t(look.key)}`}</Txt>
        </View>
        {test.runtimeMs !== undefined && <Txt variant="small" color={colors.subtle}>{`${test.runtimeMs} ms`}</Txt>}
      </View>
      <Mono label={t('input')} value={test.input} />
      {test.expected !== undefined && <Mono label={t('expected')} value={test.expected} />}
      {test.actual !== undefined && <Mono label={t('yourOutput')} value={test.actual} color={test.status === 'wrong_answer' ? colors.alert : colors.surface} />}
      {!!test.logs && <Mono label={t('printed')} value={test.logs} color={colors.orangeSoft} />}
      {!!test.error && <Mono label={t('runtimeError')} value={test.error} color={colors.alert} />}
    </View>
  );
}

export function ProblemWorkspace({ problem }: { problem: DsaProblem }) {
  const t = useDsaT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const keyboard = useSoftKeyboardVisible();
  const { state, actions } = useAppStore();
  const progress = useDsaProgress();
  const { energy, wait } = useEnergy();
  const editor = useRef<CodeEditorHandle>(null);

  const [language, setLanguage] = useState<DsaLanguage>(() => dsaStore.get().solved[problem.id]?.language ?? 'javascript');
  const [sources, setSources] = useState<Record<DsaLanguage, string>>(() => {
    const { drafts } = dsaStore.get();
    return {
      javascript: drafts[`${problem.id}:javascript`] ?? problem.starter.javascript,
      python: drafts[`${problem.id}:python`] ?? problem.starter.python,
    };
  });
  const [panel, setPanel] = useState<Panel>('problem');
  const [customInputs, setCustomInputs] = useState<string[]>([]);
  const [customDraft, setCustomDraft] = useState('');
  const [busy, setBusy] = useState<'run' | 'submit' | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [runnerError, setRunnerError] = useState<string | null>(null);
  const [tests, setTests] = useState<TestResult[] | null>(null);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [reward, setReward] = useState<DsaReward | null>(null);
  const [charged, setCharged] = useState(false);
  const [visualArgs, setVisualArgs] = useState<unknown[] | null>(null);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [hintError, setHintError] = useState(false);
  const [noEnergy, setNoEnergy] = useState(false);
  const [spoiler, setSpoiler] = useState(false);
  const [editorialOpen, setEditorialOpen] = useState(false);
  const [comparing, setComparing] = useState(false);
  const [snippetsOpen, setSnippetsOpen] = useState(false);

  const source = sources[language];
  const solved = !!progress.solved[problem.id];
  const hintLevel = progress.hints[problem.id] ?? 0;
  const ideLanguage = findIdeLanguage(language);
  const { problem: daily } = useDailyProblem();
  const isDaily = daily?.id === problem.id;

  // Save drafts after typing pauses.
  useEffect(() => {
    const timer = setTimeout(() => {
      dsaStore.update((p) => {
        const js = `${problem.id}:javascript`;
        const py = `${problem.id}:python`;
        if ((p.drafts[js] ?? problem.starter.javascript) === sources.javascript && (p.drafts[py] ?? problem.starter.python) === sources.python) return p;
        return { ...p, drafts: { ...p.drafts, [js]: sources.javascript, [py]: sources.python } };
      });
    }, 500);
    return () => clearTimeout(timer);
  }, [sources, problem]);

  const prepared = async () => {
    setRunnerError(null);
    if (!codeRunnerService.needsPreparing?.(language)) return true;
    setPreparing(true);
    const ok = (await codeRunnerService.prepare?.(language)) ?? true;
    setPreparing(false);
    if (!ok) setRunnerError(t('pythonFailed'));
    return ok;
  };

  const run = async () => {
    if (busy) return;
    setBusy('run');
    setPanel('result');
    setVerdict(null);
    setReward(null);
    setCharged(false);
    try {
      if (!(await prepared())) return;
      setTests(await judgeService.run(problem.id, { languageId: language, source, customInputs }));
    } catch (error) {
      setRunnerError(error instanceof Error ? error.message : t('internalError'));
    } finally {
      setBusy(null);
    }
  };

  const submit = async () => {
    if (busy) return;
    if (energy <= 0) {
      setNoEnergy(true);
      return;
    }
    setBusy('submit');
    setPanel('result');
    setTests(null);
    setVerdict(null);
    setReward(null);
    setCharged(false);
    try {
      if (!(await prepared())) return;
      const result = await judgeService.submit(problem.id, { languageId: language, source });
      setVerdict(result);
      // Checked again here, in case midnight passed while the screen was open.
      const stillDaily = dailyProblemId(dailyPool, Date.now()) === problem.id;
      const scored = await dsaPathService.recordSubmission(problem.id, language, result, stillDaily);
      if (scored) {
        actions.applyDsaReward(scored);
        setReward(scored);
      }
      setCharged(['wrong_answer', 'time_limit', 'runtime_error'].includes(result.status));
    } catch (error) {
      setRunnerError(error instanceof Error ? error.message : t('internalError'));
    } finally {
      setBusy(null);
    }
  };

  const unlockHint = async () => {
    const ok = await dsaPathService.unlockHint(problem.id);
    setHintError(!ok);
  };

  const openEditorial = () => {
    if (solved) setEditorialOpen(true);
    else setSpoiler(true);
  };

  const confirmSpoiler = () => {
    setSpoiler(false);
    void dsaPathService.markEditorialRead(problem.id);
    setEditorialOpen(true);
  };

  const addCustom = () => {
    const text = customDraft.trim();
    if (!text) return;
    setCustomInputs((list) => [...list, text].slice(-6));
    setCustomDraft('');
  };

  const insertSnippet = (text: string) => {
    setSnippetsOpen(false);
    const at = text.indexOf('|');
    const clean = text.replace('|', '');
    editor.current?.insert(clean, at < 0 ? 0 : at - clean.length);
  };

  const next = reward ? nextAfterProblem(problem.id) : null;
  const panels: Panel[] = wide ? ['problem', 'tests', 'result'] : ['problem', 'code', 'tests', 'result'];
  const shownPanel: Panel = wide && panel === 'code' ? 'problem' : panel;
  const panelLabel: Record<Panel, DsaStringKey> = { problem: 'tabProblem', code: 'tabCode', tests: 'tabTests', result: 'tabResult' };
  const look = verdict ? VERDICT[verdict.status] : null;

  const problemPanel = (
    <ScrollView style={styles.fill} contentContainerStyle={styles.pad}>
      <View style={styles.tags}>
        <View style={[styles.tag, { backgroundColor: `${DIFFICULTY[problem.difficulty]}33`, borderColor: 'transparent' }]}>
          <Txt variant="label" color={DIFFICULTY[problem.difficulty]} style={{ fontSize: 12 }}>{problem.difficulty}</Txt>
        </View>
        {problem.tags.map((tag) => (
          <View key={tag} style={[styles.tag, { backgroundColor: colors.graphite, borderColor: 'transparent' }]}>
            <Txt variant="small" color={colors.subtle}>{tag}</Txt>
          </View>
        ))}
        {solved && (
          <View style={[styles.tag, { backgroundColor: `${GOOD}33`, borderColor: 'transparent' }]}>
            <Txt variant="small" color={GOOD}>{t('solved')}</Txt>
          </View>
        )}
      </View>
      <Txt variant="body" color={colors.surface} style={styles.statement}>{problem.statement}</Txt>
      <Txt variant="h3" color={colors.white}>{t('examples')}</Txt>
      {problem.examples.map((example, index) => (
        <View key={index} style={styles.card}>
          <Txt variant="label" color={colors.white}>{`${t('example')} ${index + 1}`}</Txt>
          <Mono label={t('input')} value={showArgs(example.args)} />
          <Mono label={t('output')} value={showValue(example.output)} />
          {!!example.explanation && <Txt variant="small" color={colors.subtle}>{example.explanation}</Txt>}
          <Pressable accessibilityRole="button" accessibilityLabel={`${t('visualise')} ${index + 1}`} onPress={() => setVisualArgs(example.args)} style={styles.visualise}>
            <Icon name="play" size={13} color={colors.white} />
            <Txt variant="label" color={colors.white}>{t('visualise')}</Txt>
          </Pressable>
        </View>
      ))}
      <Txt variant="h3" color={colors.white}>{t('constraints')}</Txt>
      <View style={styles.card}>
        {problem.constraints.map((constraint) => <Txt key={constraint} variant="mono" color={colors.surface}>{constraint}</Txt>)}
      </View>
      <View style={styles.linkRow}>
        <Button label={t('hints')} icon="help" variant="secondary" size="md" style={styles.fill} onPress={() => setHintsOpen(true)} />
        <Button label={t('editorial')} icon="book" variant="secondary" size="md" style={styles.fill} onPress={openEditorial} />
      </View>
    </ScrollView>
  );

  const testsPanel = (
    <ScrollView style={styles.fill} contentContainerStyle={styles.pad} keyboardShouldPersistTaps="handled">
      <Txt variant="h3" color={colors.white}>{t('publicTests')}</Txt>
      {problem.publicTests.map((test, index) => (
        <View key={index} style={styles.card}>
          <Txt variant="label" color={colors.white}>{`${t('example')} ${index + 1}`}</Txt>
          <Mono label={t('input')} value={showArgs(test.args)} />
          <Mono label={t('expected')} value={showValue(test.expected)} />
        </View>
      ))}
      <Txt variant="h3" color={colors.white}>{t('customTests')}</Txt>
      {customInputs.map((input, index) => (
        <View key={`${input}-${index}`} style={[styles.card, styles.rowBetween]}>
          <Txt variant="mono" color={colors.surface} style={styles.fill}>{input}</Txt>
          <Pressable accessibilityRole="button" accessibilityLabel={`${t('remove')}: ${input}`} hitSlop={8} onPress={() => setCustomInputs((list) => list.filter((_, i) => i !== index))}>
            <Icon name="close" size={16} color={colors.subtle} />
          </Pressable>
        </View>
      ))}
      <TextInput
        value={customDraft}
        onChangeText={setCustomDraft}
        onSubmitEditing={addCustom}
        placeholder={t('customHint', { sample: showArgs(problem.examples[0].args) })}
        placeholderTextColor={colors.subtle}
        autoCapitalize="none"
        autoCorrect={false}
        spellCheck={false}
        accessibilityLabel={t('customTests')}
        style={styles.customInput}
      />
      <Button label={t('addInput')} icon="plus" variant="secondary" size="md" disabled={!customDraft.trim()} onPress={addCustom} />
    </ScrollView>
  );

  const resultPanel = (
    <ScrollView style={styles.fill} contentContainerStyle={styles.pad}>
      {(busy || preparing) && (
        <View style={styles.center} accessibilityLiveRegion="polite">
          <Byte size={84} pose="idle" mood="thinking" talking />
          <ActivityIndicator size="small" color={colors.orange} />
          <Txt variant="body" color={colors.surface} align="center">
            {preparing ? t('preparingPython', { mb: PYTHON_DOWNLOAD_MB }) : busy === 'submit' ? t('submitting') : t('running')}
          </Txt>
        </View>
      )}
      {!busy && !!runnerError && (
        <View style={styles.card}>
          <Txt variant="label" color={colors.alert}>{t('internalError')}</Txt>
          <Txt variant="body" color={colors.surface}>{runnerError}</Txt>
        </View>
      )}
      {!busy && !runnerError && !tests && !verdict && <Txt variant="body" color={colors.subtle} align="center" style={styles.empty}>{t('runToSee')}</Txt>}
      {!busy && verdict && look && (
        <View style={styles.card} accessibilityLiveRegion="assertive">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Byte size={76} pose={verdict.status === 'accepted' ? 'cheer' : 'point'} mood={verdict.status === 'accepted' ? 'excited' : 'surprised'} />
            <Txt variant="h1" color={look.color} style={{ flex: 1 }}>{t(look.key)}</Txt>
          </View>
          <Txt variant="bodyStrong" color={colors.surface}>{t('passedCount', { passed: verdict.passed, total: verdict.total })}</Txt>
          {verdict.firstFailure && <Txt variant="small" color={colors.subtle}>{verdict.firstFailure.scope === 'hidden' ? t('hiddenFailed') : t('publicFailed')}</Txt>}
          {!!verdict.message && <Txt variant="mono" color={colors.alert} selectable>{verdict.message}</Txt>}
          {verdict.status !== 'accepted' && <Txt variant="small" color={charged ? colors.yellow : colors.subtle}>{charged ? t('energyCost') : t('noEnergyCost')}</Txt>}
          <View style={styles.stats}>
            <View style={styles.stat}>
              <Txt variant="small" color={colors.subtle}>{t('runtime')}</Txt>
              <Txt variant="label" color={colors.white}>{verdict.runtimeMs !== undefined ? `${verdict.runtimeMs} ms` : '—'}</Txt>
            </View>
            <View style={styles.stat}>
              <Txt variant="small" color={colors.subtle}>{t('memory')}</Txt>
              <Txt variant="label" color={colors.white}>{verdict.memoryKb !== undefined ? `${verdict.memoryKb} KB` : t('memoryLater')}</Txt>
            </View>
          </View>
        </View>
      )}
      {!busy && reward && (
        <View style={styles.rewardCard}>
          <Txt variant="h2" color={colors.white}>{t('problemDone')}</Txt>
          <RewardStats dark reward={reward} streak={state.streak} />
          <Txt variant="small" color={colors.subtle}>{t('graphLater')}</Txt>
          <Button label={t('showEditorial')} icon="book" variant="light" size="md" onPress={() => setEditorialOpen(true)} />
          {next && <Button label={`${t('nextStep')}: ${next.title}`} iconRight="arrowRight" variant="accent" size="md" onPress={next.open} />}
          <Button label={t('backToPath')} variant="secondary" size="md" onPress={() => router.replace('/dsa')} />
        </View>
      )}
      {!busy && tests?.map((test, index) => <TestRow key={test.id} test={test} index={index} />)}
      {!busy && (tests || verdict) && judgeService.mode === 'practice' && <Txt variant="small" color={colors.subtle}>{t('practiceNote')}</Txt>}
    </ScrollView>
  );

  const editorPanel = (
    <View style={styles.fill}>
      <View style={styles.languageRow} accessibilityRole="radiogroup" accessibilityLabel="Language">
        {LANGUAGES.map((option) => (
          <Pressable
            key={option.id}
            accessibilityRole="radio"
            accessibilityState={{ selected: language === option.id }}
            onPress={() => {
              setLanguage(option.id);
              setTests(null);
              setVerdict(null);
              setReward(null);
              setRunnerError(null);
            }}
            style={[styles.languageChip, language === option.id && styles.languageOn]}>
            <Txt variant="label" color={language === option.id ? colors.ink : colors.white}>{option.name}</Txt>
          </Pressable>
        ))}
      </View>
      <View style={styles.editor}>
        <CodeEditor
          ref={editor}
          documentKey={`${problem.id}:${language}`}
          value={source}
          language={ideLanguage.editor}
          label={`${ideLanguage.name} code for ${problem.title}`}
          onChange={(value, key) => {
            const changed = key.endsWith(':python') ? 'python' : 'javascript';
            setSources((current) => ({ ...current, [changed]: value }));
          }}
        />
      </View>
      {(wide || panel === 'code') && <CodingKeys set="ide" editor={editor} onSnippets={() => setSnippetsOpen(true)} />}
    </View>
  );

  const actionsRow = !keyboard && (
    <View style={[styles.actions, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>
      <Button label={busy === 'run' ? t('running') : t('run')} icon="play" variant="secondary" size="md" loading={busy === 'run'} disabled={!!busy} style={styles.fill} onPress={() => void run()} />
      <Button label={busy === 'submit' ? t('submitting') : t('submit')} icon="check" variant="accent" size="md" loading={busy === 'submit'} disabled={!!busy} style={styles.fill} onPress={() => void submit()} />
    </View>
  );

  return (
    <KeyboardAvoidingView style={[styles.root, { paddingTop: insets.top + 4 }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      {!keyboard && (
        <View style={styles.header}>
          <CircleButton icon="chevronLeft" label="Back" variant="soft" size={40} onPress={() => goBack('/dsa')} />
          <View style={styles.fill}>
            {isDaily && <Txt variant="kicker" color={colors.yellow}>{t('dailyProblem').toUpperCase()}</Txt>}
            <Txt variant="h3" color={colors.white} numberOfLines={1}>{problem.title}</Txt>
          </View>
          <EnergyPill dark />
          <GemPill dark />
        </View>
      )}
      {!keyboard && (
        <View style={styles.tabs} accessibilityRole="tablist">
          {panels.map((item) => (
            <Pressable key={item} accessibilityRole="tab" accessibilityState={{ selected: shownPanel === item }} onPress={() => setPanel(item)} style={[styles.tab, shownPanel === item && styles.tabOn]}>
              <Txt variant="label" numberOfLines={1} color={shownPanel === item ? colors.white : colors.subtle}>{t(panelLabel[item])}</Txt>
            </Pressable>
          ))}
        </View>
      )}

      <View style={[styles.stage, wide && styles.stageWide]}>
        {wide ? (
          <>
            <View style={styles.side}>
              {shownPanel === 'problem' && problemPanel}
              {shownPanel === 'tests' && testsPanel}
              {shownPanel === 'result' && resultPanel}
            </View>
            <View style={styles.side}>{editorPanel}</View>
          </>
        ) : (
          <>
            {/* The editor stays mounted so typing and undo history survive tab changes. */}
            <View style={[styles.fill, panel !== 'code' && styles.behind]}>{editorPanel}</View>
            {panel === 'problem' && <View style={styles.fill}>{problemPanel}</View>}
            {panel === 'tests' && <View style={styles.fill}>{testsPanel}</View>}
            {panel === 'result' && <View style={styles.fill}>{resultPanel}</View>}
          </>
        )}
      </View>
      {actionsRow}

      {!!reward?.firstClear && <PixelConfetti />}

      <SnippetSheet visible={snippetsOpen} snippets={ideLanguage.snippets} onPick={(snippet) => insertSnippet(snippet.text)} onClose={() => setSnippetsOpen(false)} />

      <Modal visible={visualArgs !== null} transparent animationType="fade" onRequestClose={() => setVisualArgs(null)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Txt variant="h2" color={colors.white}>{t('visualise')}</Txt>
            {visualArgs && <FramePlayer dark frames={exampleFrames(problem, visualArgs)} />}
            <Button label={t('close')} variant="light" size="md" onPress={() => setVisualArgs(null)} />
          </View>
        </View>
      </Modal>

      <Modal visible={hintsOpen} transparent animationType="fade" onRequestClose={() => setHintsOpen(false)}>
        <View style={styles.backdrop}>
          <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheet}>
            <View style={styles.rowBetween}>
              <Txt variant="h2" color={colors.white}>{t('hints')}</Txt>
              <GemPill dark />
            </View>
            {problem.hints.slice(0, hintLevel).map((hint, index) => (
              <View key={index} style={styles.card}>
                <Txt variant="label" color={colors.orange}>{`${t('hint')} ${index + 1}`}</Txt>
                <Txt variant={index === 2 ? 'mono' : 'body'} color={colors.surface}>{hint}</Txt>
              </View>
            ))}
            {hintLevel < HINT_COSTS.length ? (
              <Button label={`${t('unlockHint')} ${hintLevel + 1} · ${HINT_COSTS[hintLevel]}`} icon="sparkle" variant="accent" size="md" disabled={progress.wallet.gems < HINT_COSTS[hintLevel]} onPress={() => void unlockHint()} />
            ) : (
              <Txt variant="small" color={colors.subtle}>{t('allHints')}</Txt>
            )}
            {(hintError || (hintLevel < HINT_COSTS.length && progress.wallet.gems < HINT_COSTS[hintLevel])) && <Txt variant="small" color={colors.yellow}>{t('notEnoughGems')}</Txt>}
            <Button label={t('close')} variant="light" size="md" onPress={() => setHintsOpen(false)} />
          </ScrollView>
        </View>
      </Modal>

      <Modal visible={noEnergy} transparent animationType="fade" onRequestClose={() => setNoEnergy(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Icon name="bolt" size={30} color={colors.yellow} />
            <Txt variant="h2" color={colors.white}>{t('noEnergyTitle')}</Txt>
            <Txt variant="body" color={colors.surface}>{t('noEnergyBody', { time: wait ?? '30m' })}</Txt>
            <Button label={t('reviewLesson')} variant="accent" size="md" onPress={() => { setNoEnergy(false); router.push('/dsa'); }} />
            <Button label={t('keepCoding')} variant="light" size="md" onPress={() => setNoEnergy(false)} />
          </View>
        </View>
      </Modal>

      <Modal visible={spoiler} transparent animationType="fade" onRequestClose={() => setSpoiler(false)}>
        <View style={styles.backdrop}>
          <View style={styles.sheet}>
            <Txt variant="h2" color={colors.white}>{t('spoilerTitle')}</Txt>
            <Txt variant="body" color={colors.surface}>{t('spoilerBody')}</Txt>
            <Button label={t('showIt')} variant="accent" size="md" onPress={confirmSpoiler} />
            <Button label={t('notNow')} variant="light" size="md" onPress={() => setSpoiler(false)} />
          </View>
        </View>
      </Modal>

      <Modal visible={editorialOpen} animationType="slide" onRequestClose={() => setEditorialOpen(false)}>
        <View style={[styles.root, { paddingTop: insets.top + 6 }]}>
          <View style={styles.header}>
            <CircleButton icon="close" label={t('close')} variant="soft" size={40} onPress={() => setEditorialOpen(false)} />
            <Txt variant="h3" color={colors.white} style={styles.fill}>{t('editorial')}</Txt>
          </View>
          <ScrollView style={styles.fill} contentContainerStyle={[styles.pad, { paddingBottom: insets.bottom + space.xl }]}>
            <Txt variant="h2" color={colors.white}>{problem.title}</Txt>
            <View style={styles.card}>
              <Txt variant="label" color={colors.orange}>{t('approach')}</Txt>
              <Txt variant="body" color={colors.surface}>{problem.editorial.approach}</Txt>
            </View>
            <View style={styles.card}>
              <Txt variant="label" color={colors.orange}>{t('complexity')}</Txt>
              <Txt variant="mono" color={colors.white}>{`${t('time')}: ${problem.editorial.time}`}</Txt>
              <Txt variant="mono" color={colors.white}>{`${t('space')}: ${problem.editorial.space}`}</Txt>
            </View>
            <View style={styles.card}>
              <Txt variant="label" color={colors.orange}>{t('whyItWorks')}</Txt>
              <Txt variant="body" color={colors.surface}>{problem.editorial.why}</Txt>
            </View>
            <Txt variant="h3" color={colors.white}>{`${t('reference')} · ${ideLanguage.name}`}</Txt>
            <CodeBlock code={problem.reference[language].trimEnd()} />
            <Button label={t('compareCode')} icon="layers" variant="secondary" size="md" onPress={() => setComparing((value) => !value)} />
            {comparing && (
              <>
                <Txt variant="h3" color={colors.white}>{t('yourCode')}</Txt>
                <CodeBlock code={source.trimEnd()} />
              </>
            )}
          </ScrollView>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.night },
  fill: { flex: 1, minHeight: 0 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 10, paddingBottom: 7 },
  tabs: { flexDirection: 'row', height: 42, marginHorizontal: 10, marginBottom: 6, padding: 3, borderRadius: 14, backgroundColor: colors.graphite },
  tab: { flex: 1, borderRadius: 11, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 2 },
  tabOn: { backgroundColor: colors.orange },
  stage: { flex: 1, minHeight: 0, marginHorizontal: 10, borderRadius: radii.md, overflow: 'hidden', backgroundColor: colors.ink },
  stageWide: { flexDirection: 'row', gap: 8, backgroundColor: 'transparent', borderRadius: 0 },
  side: { flex: 1, minHeight: 0, borderRadius: radii.md, overflow: 'hidden', backgroundColor: colors.ink },
  behind: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0, zIndex: -1, pointerEvents: 'none' },
  pad: { gap: space.md, padding: space.lg },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 11, paddingVertical: 4, borderRadius: 12, borderWidth: 0 },
  statement: { fontSize: 15, lineHeight: 23 },
  card: { gap: 8, padding: 14, borderRadius: radii.md, backgroundColor: colors.graphite, borderLeftWidth: 4, borderLeftColor: colors.violetDeep },
  monoBlock: { gap: 2 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 1 },
  visualise: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, minHeight: 36, paddingHorizontal: 12, borderRadius: 18, backgroundColor: colors.lavender },
  linkRow: { flexDirection: 'row', gap: space.sm },
  customInput: { minHeight: 48, paddingHorizontal: 12, borderRadius: radii.sm, borderWidth: 1.5, borderColor: colors.slate, color: colors.white, fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: fonts.medium }), fontSize: 14 },
  center: { alignItems: 'center', gap: space.md, paddingVertical: 40 },
  empty: { paddingVertical: 40 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, gap: 2, padding: 9, borderRadius: 9, backgroundColor: colors.charcoal },
  rewardCard: { gap: space.md, padding: space.lg, borderRadius: radii.md, backgroundColor: colors.charcoal },
  languageRow: { flexDirection: 'row', gap: 6, padding: 6, backgroundColor: colors.graphite },
  languageChip: { minHeight: 34, paddingHorizontal: 13, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.slate },
  languageOn: { backgroundColor: colors.orange },
  editor: { flex: 1, minHeight: 0 },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: 10, paddingTop: 7 },
  backdrop: { flex: 1, justifyContent: 'center', padding: space.lg, backgroundColor: 'rgba(13,13,15,0.72)' },
  sheetScroll: { flexGrow: 0 },
  sheet: { gap: space.md, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.charcoal },
});
