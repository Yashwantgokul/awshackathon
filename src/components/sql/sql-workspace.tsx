import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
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
import { CodeBlock } from '@/components/dsa/code-block';
import { RewardStats } from '@/components/dsa/reward-card';
import { EnergyPill, GemPill, useEnergy } from '@/components/dsa/wallet';
import { PixelConfetti } from '@/components/game/rewards';
import { sqlDailyPool } from '@/data/sql';
import { useDsaT, type DsaStringKey } from '@/i18n/dsa-strings';
import { useSqlT } from '@/i18n/sql-strings';
import { useDsaProgress } from '@/services/mock/dsaProgressStore';
import { SQL_DOWNLOAD_MB } from '@/services/mock/sql-sandbox-document';
import { sqlJudge } from '@/services/mock/sqlJudge';
import { sqlPathService } from '@/services/mock/sqlPathService';
import { sqlStore, useSqlProgress } from '@/services/mock/sqlProgressStore';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { DsaReward, VerdictStatus } from '@/types/dsa';
import type { SqlProblem, SqlRunResult, SqlVerdict } from '@/types/sql';
import { dailyProblemId, HINT_COSTS } from '@/utils/dsa-rules';
import { tableData } from '@/utils/sql-judge';
import { nextAfterSqlProblem } from '@/utils/sql-nav';

import { useDailySql } from './daily';
import { ResultGrid } from './result-grid';

type Panel = 'problem' | 'code' | 'result';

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

const SNIPPETS = [
  { label: 'SELECT … FROM … WHERE', text: 'SELECT |\nFROM \nWHERE ' },
  { label: 'ORDER BY … LIMIT', text: 'ORDER BY | DESC\nLIMIT ' },
  { label: 'GROUP BY … HAVING', text: 'GROUP BY |\nHAVING COUNT(*) > ' },
  { label: 'JOIN … ON', text: 'JOIN | ON ' },
  { label: 'LEFT JOIN … ON', text: 'LEFT JOIN | ON ' },
  { label: 'CASE WHEN', text: 'CASE WHEN | THEN  ELSE  END' },
  { label: 'COUNT(*)', text: 'COUNT(*)|' },
  { label: 'COALESCE', text: 'COALESCE(|, 0)' },
];

export function SqlWorkspace({ problem }: { problem: SqlProblem }) {
  const t = useDsaT();
  const s = useSqlT();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 900;
  const keyboard = useSoftKeyboardVisible();
  const { state, actions } = useAppStore();
  const wallet = useDsaProgress().wallet;
  const progress = useSqlProgress();
  const { energy, wait } = useEnergy();
  const editor = useRef<CodeEditorHandle>(null);

  const [source, setSource] = useState(() => sqlStore.get().drafts[problem.id] ?? problem.starter);
  const [panel, setPanel] = useState<Panel>('problem');
  const [busy, setBusy] = useState<'run' | 'submit' | null>(null);
  const [preparing, setPreparing] = useState(false);
  const [runnerError, setRunnerError] = useState<string | null>(null);
  const [result, setResult] = useState<SqlRunResult | null>(null);
  const [verdict, setVerdict] = useState<SqlVerdict | null>(null);
  const [reward, setReward] = useState<DsaReward | null>(null);
  const [charged, setCharged] = useState(false);
  const [hintsOpen, setHintsOpen] = useState(false);
  const [hintError, setHintError] = useState(false);
  const [noEnergy, setNoEnergy] = useState(false);
  const [spoiler, setSpoiler] = useState(false);
  const [editorialOpen, setEditorialOpen] = useState(false);
  const [snippetsOpen, setSnippetsOpen] = useState(false);

  const solved = !!progress.solved[problem.id];
  const hintLevel = progress.hints[problem.id] ?? 0;
  const { problem: daily } = useDailySql();
  const isDaily = daily?.id === problem.id;

  // Save drafts after typing pauses.
  useEffect(() => {
    const timer = setTimeout(() => {
      sqlStore.update((p) => ((p.drafts[problem.id] ?? problem.starter) === source ? p : { ...p, drafts: { ...p.drafts, [problem.id]: source } }));
    }, 500);
    return () => clearTimeout(timer);
  }, [source, problem]);

  const prepared = async () => {
    setRunnerError(null);
    if (!sqlJudge.needsPreparing()) return true;
    setPreparing(true);
    const ok = await sqlJudge.prepare();
    setPreparing(false);
    if (!ok) setRunnerError(s('sqlFailed'));
    return ok;
  };

  const clear = () => {
    setResult(null);
    setVerdict(null);
    setReward(null);
    setCharged(false);
  };

  const run = async () => {
    if (busy) return;
    setBusy('run');
    setPanel('result');
    clear();
    try {
      if (!(await prepared())) return;
      setResult(await sqlJudge.run(problem.id, source));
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
    clear();
    try {
      if (!(await prepared())) return;
      const next = await sqlJudge.submit(problem.id, source);
      setVerdict(next);
      // Checked again here, in case midnight passed while the screen was open.
      const stillDaily = dailyProblemId(sqlDailyPool, Date.now()) === problem.id;
      const scored = await sqlPathService.recordSubmission(problem.id, next, stillDaily);
      if (scored) {
        actions.applyDsaReward(scored, 'SQL Quest');
        setReward(scored);
      }
      setCharged(['wrong_answer', 'time_limit', 'runtime_error'].includes(next.status));
    } catch (error) {
      setRunnerError(error instanceof Error ? error.message : t('internalError'));
    } finally {
      setBusy(null);
    }
  };

  const unlockHint = async () => setHintError(!(await sqlPathService.unlockHint(problem.id)));

  const openEditorial = () => {
    if (solved) setEditorialOpen(true);
    else setSpoiler(true);
  };

  const confirmSpoiler = () => {
    setSpoiler(false);
    void sqlPathService.markEditorialRead(problem.id);
    setEditorialOpen(true);
  };

  const insertSnippet = (text: string) => {
    setSnippetsOpen(false);
    const at = text.indexOf('|');
    const clean = text.replace('|', '');
    editor.current?.insert(clean, at < 0 ? 0 : at - clean.length);
  };

  const next = reward ? nextAfterSqlProblem(problem.id) : null;
  const panels: Panel[] = wide ? ['problem', 'result'] : ['problem', 'code', 'result'];
  const shownPanel: Panel = wide && panel === 'code' ? 'problem' : panel;
  const panelLabel: Record<Panel, string> = { problem: t('tabProblem'), code: s('tabQuery'), result: t('tabResult') };
  const look = verdict ? VERDICT[verdict.status] : null;

  const problemPanel = (
    <ScrollView style={styles.fill} contentContainerStyle={styles.pad}>
      <View style={styles.tags}>
        <View style={[styles.tag, { backgroundColor: `${DIFFICULTY[problem.difficulty]}33` }]}>
          <Txt variant="label" color={DIFFICULTY[problem.difficulty]} style={{ fontSize: 12 }}>{problem.difficulty}</Txt>
        </View>
        {problem.tags.map((tag) => (
          <View key={tag} style={[styles.tag, { backgroundColor: colors.graphite }]}>
            <Txt variant="small" color={colors.subtle}>{tag}</Txt>
          </View>
        ))}
        {solved && (
          <View style={[styles.tag, { backgroundColor: `${GOOD}33` }]}>
            <Txt variant="small" color={GOOD}>{t('solved')}</Txt>
          </View>
        )}
      </View>
      <Txt variant="body" color={colors.surface} style={styles.statement}>{problem.statement}</Txt>
      <View style={styles.note}>
        <Icon name="info" size={15} color={colors.lilac} />
        <Txt variant="small" color={colors.subtle} style={styles.fill}>{`${problem.ordered ? s('inOrder') : s('anyOrder')} ${s('formatHint')}`}</Txt>
      </View>
      <Txt variant="h3" color={colors.white}>{s('exampleData')}</Txt>
      {problem.tables.map((table) => (
        <View key={table.name} style={{ gap: 6 }}>
          <ResultGrid dark title={table.name} table={tableData(table, problem.example)} />
          <Txt variant="small" color={colors.subtle}>{table.columns.map((c) => `${c.name} ${c.type}`).join(' · ')}</Txt>
        </View>
      ))}
      <View style={styles.linkRow}>
        <Button label={t('hints')} icon="help" variant="secondary" size="md" style={styles.fill} onPress={() => setHintsOpen(true)} />
        <Button label={t('editorial')} icon="book" variant="secondary" size="md" style={styles.fill} onPress={openEditorial} />
      </View>
    </ScrollView>
  );

  const resultPanel = (
    <ScrollView style={styles.fill} contentContainerStyle={styles.pad}>
      {(busy || preparing) && (
        <View style={styles.center} accessibilityLiveRegion="polite">
          <Byte size={84} pose="idle" mood="thinking" talking />
          <ActivityIndicator size="small" color={colors.lavender} />
          <Txt variant="body" color={colors.surface} align="center">
            {preparing ? s('preparingSql', { mb: SQL_DOWNLOAD_MB }) : busy === 'submit' ? t('submitting') : t('running')}
          </Txt>
        </View>
      )}
      {!busy && !!runnerError && (
        <View style={styles.card}>
          <Txt variant="label" color={colors.alert}>{t('internalError')}</Txt>
          <Txt variant="body" color={colors.surface}>{runnerError}</Txt>
        </View>
      )}
      {!busy && !runnerError && !result && !verdict && <Txt variant="body" color={colors.subtle} align="center" style={styles.empty}>{s('runToSee')}</Txt>}

      {!busy && verdict && look && (
        <View style={styles.card} accessibilityLiveRegion="assertive">
          <View style={styles.inline}>
            <Byte size={76} pose={verdict.status === 'accepted' ? 'cheer' : 'point'} mood={verdict.status === 'accepted' ? 'excited' : 'surprised'} />
            <Txt variant="h1" color={look.color} style={styles.fill}>{verdict.status === 'runtime_error' || verdict.status === 'compile_error' ? s('sqlError') : t(look.key)}</Txt>
          </View>
          <Txt variant="bodyStrong" color={colors.surface}>{s('datasetsPassed', { passed: verdict.passed, total: verdict.total })}</Txt>
          {!!verdict.reason && <Txt variant="body" color={colors.surface}>{verdict.reason}</Txt>}
          {verdict.firstFailure && verdict.status === 'wrong_answer' && <Txt variant="small" color={colors.subtle}>{verdict.firstFailure.scope === 'hidden' ? s('hiddenData') : s('publicData')}</Txt>}
          {!!verdict.message && <Txt variant="mono" color={colors.alert} selectable>{verdict.message}</Txt>}
          {verdict.status !== 'accepted' && <Txt variant="small" color={charged ? colors.yellow : colors.subtle}>{charged ? t('energyCost') : t('noEnergyCost')}</Txt>}
          {verdict.runtimeMs !== undefined && <Txt variant="small" color={colors.subtle}>{`${t('runtime')}: ${verdict.runtimeMs} ms`}</Txt>}
        </View>
      )}

      {!busy && reward && (
        <View style={styles.rewardCard}>
          <Txt variant="h2" color={colors.white}>{t('problemDone')}</Txt>
          <RewardStats dark reward={reward} streak={state.streak} />
          <Button label={t('showEditorial')} icon="book" variant="light" size="md" onPress={() => setEditorialOpen(true)} />
          {next && <Button label={`${t('nextStep')}: ${next.title}`} iconRight="arrowRight" variant="accent" size="md" onPress={next.open} />}
          <Button label={t('backToPath')} variant="secondary" size="md" onPress={() => router.replace('/sql')} />
        </View>
      )}

      {!busy && result && (
        <>
          <View style={styles.card} accessibilityLiveRegion="polite">
            <View style={styles.inline}>
              <Icon name={result.status === 'passed' ? 'check' : 'close'} size={17} color={result.status === 'passed' ? GOOD : colors.alert} strokeWidth={2.4} />
              <Txt variant="label" color={result.status === 'passed' ? GOOD : colors.alert}>
                {result.status === 'passed' ? s('matches') : result.status === 'error' ? s('sqlError') : t('wrongAnswer')}
              </Txt>
            </View>
            {!result.outcome.ok && <Txt variant="mono" color={colors.alert} selectable>{result.outcome.error}</Txt>}
            {!!result.reason && <Txt variant="body" color={colors.surface}>{result.reason}</Txt>}
            {result.outcome.ok && <Txt variant="small" color={colors.subtle}>{`${t('runtime')}: ${result.outcome.ms} ms`}</Txt>}
          </View>
          {result.outcome.ok && <ResultGrid dark title={s('yourResult')} table={result.outcome.table} />}
          <ResultGrid dark title={s('expectedResult')} table={result.expected} />
        </>
      )}
    </ScrollView>
  );

  const editorPanel = (
    <View style={styles.fill}>
      <View style={styles.editor}>
        <CodeEditor ref={editor} documentKey={`sql:${problem.id}`} value={source} language="sql" label={`SQL query for ${problem.title}`} onChange={(value) => setSource(value)} />
      </View>
      {(wide || panel === 'code') && <CodingKeys set="sql" editor={editor} onSnippets={() => setSnippetsOpen(true)} />}
    </View>
  );

  return (
    <KeyboardAvoidingView style={[styles.root, { paddingTop: insets.top + 4 }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style="light" />
      {!keyboard && (
        <View style={styles.header}>
          <CircleButton icon="chevronLeft" label="Back" variant="soft" size={40} onPress={() => goBack('/sql')} />
          <View style={styles.fill}>
            {isDaily && <Txt variant="kicker" color={colors.yellow}>{s('dailyQuery').toUpperCase()}</Txt>}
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
              <Txt variant="label" numberOfLines={1} color={shownPanel === item ? colors.white : colors.subtle}>{panelLabel[item]}</Txt>
            </Pressable>
          ))}
        </View>
      )}

      <View style={[styles.stage, wide && styles.stageWide]}>
        {wide ? (
          <>
            <View style={styles.side}>
              {shownPanel === 'problem' && problemPanel}
              {shownPanel === 'result' && resultPanel}
            </View>
            <View style={styles.side}>{editorPanel}</View>
          </>
        ) : (
          <>
            {/* The editor stays mounted so typing and undo history survive tab changes. */}
            <View style={[styles.fill, panel !== 'code' && styles.behind]}>{editorPanel}</View>
            {panel === 'problem' && <View style={styles.fill}>{problemPanel}</View>}
            {panel === 'result' && <View style={styles.fill}>{resultPanel}</View>}
          </>
        )}
      </View>
      {!keyboard && (
        <View style={[styles.actions, { paddingBottom: Math.max(insets.bottom, space.sm) }]}>
          <Button label={busy === 'run' ? t('running') : t('run')} icon="play" variant="secondary" size="md" loading={busy === 'run'} disabled={!!busy} style={styles.fill} onPress={() => void run()} />
          <Button label={busy === 'submit' ? t('submitting') : t('submit')} icon="check" variant="accent" size="md" loading={busy === 'submit'} disabled={!!busy} style={styles.fill} onPress={() => void submit()} />
        </View>
      )}

      {!!reward?.firstClear && <PixelConfetti />}

      <SnippetSheet visible={snippetsOpen} snippets={SNIPPETS} onPick={(snippet) => insertSnippet(snippet.text)} onClose={() => setSnippetsOpen(false)} />

      <Modal visible={hintsOpen} transparent animationType="fade" onRequestClose={() => setHintsOpen(false)}>
        <View style={styles.backdrop}>
          <ScrollView style={styles.sheetScroll} contentContainerStyle={styles.sheet}>
            <View style={styles.rowBetween}>
              <Txt variant="h2" color={colors.white}>{t('hints')}</Txt>
              <GemPill dark />
            </View>
            {problem.hints.slice(0, hintLevel).map((hint, index) => (
              <View key={index} style={styles.card}>
                <Txt variant="label" color={colors.lavender}>{`${t('hint')} ${index + 1}`}</Txt>
                <Txt variant={index === 2 ? 'mono' : 'body'} color={colors.surface}>{hint}</Txt>
              </View>
            ))}
            {hintLevel < HINT_COSTS.length ? (
              <Button label={`${t('unlockHint')} ${hintLevel + 1} · ${HINT_COSTS[hintLevel]}`} icon="sparkle" variant="accent" size="md" disabled={wallet.gems < HINT_COSTS[hintLevel]} onPress={() => void unlockHint()} />
            ) : (
              <Txt variant="small" color={colors.subtle}>{t('allHints')}</Txt>
            )}
            {(hintError || (hintLevel < HINT_COSTS.length && wallet.gems < HINT_COSTS[hintLevel])) && <Txt variant="small" color={colors.yellow}>{t('notEnoughGems')}</Txt>}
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
            <Button label={t('reviewLesson')} variant="accent" size="md" onPress={() => { setNoEnergy(false); router.push('/sql'); }} />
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
              <Txt variant="label" color={colors.lavender}>{t('approach')}</Txt>
              <Txt variant="body" color={colors.surface}>{problem.editorial.approach}</Txt>
            </View>
            <View style={styles.card}>
              <Txt variant="label" color={colors.lavender}>{t('whyItWorks')}</Txt>
              <Txt variant="body" color={colors.surface}>{problem.editorial.why}</Txt>
            </View>
            <Txt variant="h3" color={colors.white}>{s('referenceQuery')}</Txt>
            <CodeBlock code={problem.reference} />
            <Txt variant="h3" color={colors.white}>{s('yourQuery')}</Txt>
            <CodeBlock code={source.trimEnd()} />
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
  tabOn: { backgroundColor: colors.violetDeep },
  stage: { flex: 1, minHeight: 0, marginHorizontal: 10, borderRadius: radii.md, overflow: 'hidden', backgroundColor: colors.ink },
  stageWide: { flexDirection: 'row', gap: 8, backgroundColor: 'transparent', borderRadius: 0 },
  side: { flex: 1, minHeight: 0, borderRadius: radii.md, overflow: 'hidden', backgroundColor: colors.ink },
  behind: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, opacity: 0, zIndex: -1, pointerEvents: 'none' },
  pad: { gap: space.md, padding: space.lg },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tag: { paddingHorizontal: 11, paddingVertical: 4, borderRadius: 12 },
  statement: { fontSize: 15, lineHeight: 23 },
  note: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 10, borderRadius: radii.sm, backgroundColor: colors.graphite },
  card: { gap: 8, padding: 14, borderRadius: radii.md, backgroundColor: colors.graphite, borderLeftWidth: 4, borderLeftColor: colors.violetDeep },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  inline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  linkRow: { flexDirection: 'row', gap: space.sm },
  center: { alignItems: 'center', gap: space.md, paddingVertical: 40 },
  empty: { paddingVertical: 40 },
  rewardCard: { gap: space.md, padding: space.lg, borderRadius: radii.md, backgroundColor: colors.charcoal },
  editor: { flex: 1, minHeight: 0 },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: 10, paddingTop: 7 },
  backdrop: { flex: 1, justifyContent: 'center', padding: space.lg, backgroundColor: 'rgba(13,13,15,0.72)' },
  sheetScroll: { flexGrow: 0 },
  sheet: { gap: space.md, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.charcoal },
});
