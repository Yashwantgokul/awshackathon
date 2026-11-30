import { useState } from 'react';
import { Platform, Pressable, StyleSheet, TextInput, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useDsaT } from '@/i18n/dsa-strings';
import { colors, fonts, radii, space } from '@/theme/tokens';
import type {
  ComplexityExercise,
  Exercise,
  ExerciseAnswer,
  FillBlankExercise,
  ParsonsExercise,
  SpotBugExercise,
  TraceExercise,
  VisualSortExercise,
} from '@/types/dsa';

import { ResultGrid } from '@/components/sql/result-grid';

import { CodeBlock } from './code-block';
import { FramePlayer } from './frame-player';
import { ReorderList, type ReorderItem } from './reorder-list';

/** The same shuffle every time, and never the solved order. */
function shuffled<T>(list: T[], seedText: string) {
  let seed = 0;
  for (const char of seedText) seed = (Math.imul(seed, 31) + char.charCodeAt(0)) >>> 0;
  const same = (a: T[]) => a.every((item, index) => item === list[index]);
  let next = [...list];
  for (let round = 0; round < 8; round += 1) {
    for (let i = next.length - 1; i > 0; i -= 1) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const j = seed % (i + 1);
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (!same(next)) return next;
  }
  next = [...list.slice(1), list[0]];
  return next;
}

export function initialDraft(exercise: Exercise<unknown>): ExerciseAnswer | null {
  switch (exercise.type) {
    case 'concept':
      return { type: 'concept' };
    case 'parsons':
      return { type: 'parsons', lines: shuffled(exercise.lines, exercise.id) };
    case 'visual_sort':
      return { type: 'visual_sort', order: [...exercise.items] };
    default:
      return null;
  }
}

/** Fill-blank and bug fixes can be typed wrongly, so only empty input is blocked. */
export function draftReady(draft: ExerciseAnswer | null) {
  if (!draft) return false;
  if (draft.type === 'fill_blank') return draft.text.trim().length > 0;
  if (draft.type === 'spot_bug') return draft.line >= 0 && draft.fix.trim().length > 0;
  if (draft.type === 'complexity') return draft.time >= 0 && draft.space >= 0;
  return true;
}

/** Stable row keys, even when two lines have the same text. */
function keyed(values: string[]): ReorderItem[] {
  const seen = new Map<string, number>();
  return values.map((label) => {
    const count = seen.get(label) ?? 0;
    seen.set(label, count + 1);
    return { key: `${label}#${count}`, label };
  });
}

type ViewProps<E, A> = { exercise: E; draft: A | null; locked: boolean; onDraft: (draft: A) => void };

function Option({ label, selected, locked, onPress, mono }: { label: string; selected: boolean; locked: boolean; onPress: () => void; mono?: boolean }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected, disabled: locked }}
      accessibilityLabel={label}
      disabled={locked}
      onPress={onPress}
      style={[styles.option, selected && styles.optionOn]}>
      <Txt variant={mono ? 'mono' : 'bodyStrong'} color={selected ? colors.white : colors.ink} style={mono && styles.optionMono}>{label}</Txt>
    </Pressable>
  );
}

function TraceView({ exercise, draft, locked, onDraft }: ViewProps<TraceExercise, Extract<ExerciseAnswer, { type: 'trace' }>>) {
  const t = useDsaT();
  const [step, setStep] = useState(-1);
  const current = step >= 0 ? exercise.steps[step] : null;
  return (
    <View style={styles.stack}>
      <Txt variant="h2">{exercise.prompt}</Txt>
      <CodeBlock code={exercise.code} activeLine={current?.line} />
      <View style={styles.stepRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={step < 0 ? t('stepThrough') : t('next')}
          disabled={step >= exercise.steps.length - 1}
          onPress={() => setStep(step + 1)}
          style={[styles.stepButton, step >= exercise.steps.length - 1 && styles.dim]}>
          <Icon name="play" size={14} color={colors.ink} />
          <Txt variant="label">{step < 0 ? t('stepThrough') : t('next')}</Txt>
        </Pressable>
        {step >= 0 && (
          <Pressable accessibilityRole="button" accessibilityLabel={t('replay')} onPress={() => setStep(-1)} style={styles.stepIcon}>
            <Icon name="refresh" size={15} color={colors.ink} />
          </Pressable>
        )}
        <Txt variant="small" color={colors.muted} style={styles.flex} accessibilityLiveRegion="polite">{current?.note ?? ''}</Txt>
      </View>
      <View style={styles.options} accessibilityRole="radiogroup">
        {exercise.options.map((option, index) => (
          <Option key={option} mono label={option} locked={locked} selected={draft?.choice === index} onPress={() => onDraft({ type: 'trace', choice: index })} />
        ))}
      </View>
    </View>
  );
}

function ComplexityView({ exercise, draft, locked, onDraft }: ViewProps<ComplexityExercise, Extract<ExerciseAnswer, { type: 'complexity' }>>) {
  const t = useDsaT();
  const time = draft?.time ?? -1;
  const space_ = draft?.space ?? -1;
  return (
    <View style={styles.stack}>
      <Txt variant="h2">{exercise.prompt}</Txt>
      <CodeBlock code={exercise.code} />
      <Txt variant="kicker" color={colors.muted}>{t('time').toUpperCase()}</Txt>
      <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={t('time')}>
        {exercise.timeOptions.map((option, index) => (
          <Option key={option} mono label={option} locked={locked} selected={time === index} onPress={() => onDraft({ type: 'complexity', time: index, space: space_ })} />
        ))}
      </View>
      <Txt variant="kicker" color={colors.muted}>{t('space').toUpperCase()}</Txt>
      <View style={styles.options} accessibilityRole="radiogroup" accessibilityLabel={t('space')}>
        {exercise.spaceOptions.map((option, index) => (
          <Option key={option} mono label={option} locked={locked} selected={space_ === index} onPress={() => onDraft({ type: 'complexity', time, space: index })} />
        ))}
      </View>
    </View>
  );
}

function VisualSortView({ exercise, draft, locked, onDraft, onDragging }: ViewProps<VisualSortExercise, Extract<ExerciseAnswer, { type: 'visual_sort' }>> & { onDragging: (dragging: boolean) => void }) {
  const t = useDsaT();
  const order = draft?.order ?? exercise.items;
  const items = keyed(order.map(String));
  return (
    <View style={styles.stack}>
      <Txt variant="h2">{exercise.prompt}</Txt>
      <Txt variant="small" color={colors.muted}>{t('dragHint')}</Txt>
      <ReorderList
        items={items}
        locked={locked}
        onDragging={onDragging}
        onChange={(keys) => onDraft({ type: 'visual_sort', order: keys.map((key) => Number(key.split('#')[0])) })}
      />
    </View>
  );
}

function ParsonsView({ exercise, draft, locked, onDraft, onDragging }: ViewProps<ParsonsExercise<unknown>, Extract<ExerciseAnswer, { type: 'parsons' }>> & { onDragging: (dragging: boolean) => void }) {
  const t = useDsaT();
  const lines = draft?.lines ?? exercise.lines;
  const items = keyed(lines);
  return (
    <View style={styles.stack}>
      <Txt variant="h2">{exercise.prompt}</Txt>
      <Txt variant="small" color={colors.muted}>{t('dragHint')}</Txt>
      <ReorderList
        mono
        items={items}
        locked={locked}
        onDragging={onDragging}
        onChange={(keys) => onDraft({ type: 'parsons', lines: keys.map((key) => key.slice(0, key.lastIndexOf('#'))) })}
      />
    </View>
  );
}

const codeInput = {
  autoCapitalize: 'none',
  autoCorrect: false,
  spellCheck: false,
  autoComplete: 'off',
  placeholderTextColor: colors.subtle,
} as const;

function FillBlankView({ exercise, draft, locked, onDraft }: ViewProps<FillBlankExercise<unknown>, Extract<ExerciseAnswer, { type: 'fill_blank' }>>) {
  const t = useDsaT();
  return (
    <View style={styles.stack}>
      <Txt variant="h2">{exercise.prompt}</Txt>
      <CodeBlock code={exercise.code} activeLine={exercise.code.split('___')[0].split('\n').length} />
      <TextInput
        {...codeInput}
        value={draft?.text ?? ''}
        editable={!locked}
        onChangeText={(text) => onDraft({ type: 'fill_blank', text })}
        placeholder={t('typeAnswer')}
        accessibilityLabel={t('typeAnswer')}
        style={styles.input}
      />
    </View>
  );
}

function SpotBugView({ exercise, draft, locked, onDraft }: ViewProps<SpotBugExercise<unknown>, Extract<ExerciseAnswer, { type: 'spot_bug' }>>) {
  const t = useDsaT();
  const line = draft?.line ?? null;
  return (
    <View style={styles.stack}>
      <Txt variant="h2">{exercise.prompt}</Txt>
      <Txt variant="small" color={colors.muted}>{t('tapBadLine')}</Txt>
      <CodeBlock
        code={exercise.lines.join('\n')}
        selectedLine={line}
        onPressLine={locked ? undefined : (index) => onDraft({ type: 'spot_bug', line: index, fix: exercise.lines[index].trim() })}
      />
      {line !== null && (
        <>
          <Txt variant="kicker" color={colors.muted}>{t('fixLine').toUpperCase()}</Txt>
          <TextInput
            {...codeInput}
            value={draft?.fix ?? ''}
            editable={!locked}
            onChangeText={(fix) => onDraft({ type: 'spot_bug', line, fix })}
            accessibilityLabel={t('fixLine')}
            style={styles.input}
          />
        </>
      )}
    </View>
  );
}

type Props = {
  exercise: Exercise<unknown>;
  draft: ExerciseAnswer | null;
  locked: boolean;
  onDraft: (draft: ExerciseAnswer) => void;
  onDragging: (dragging: boolean) => void;
};

export function ExerciseView({ exercise, draft, locked, onDraft, onDragging }: Props) {
  switch (exercise.type) {
    case 'concept':
      return (
        <View style={styles.stack}>
          <Txt variant="h1">{exercise.title}</Txt>
          <Txt variant="body" style={styles.lead}>{exercise.body}</Txt>
          {!!exercise.frames?.length && <FramePlayer frames={exercise.frames} />}
          {!!exercise.table && <ResultGrid table={exercise.table} />}
          <View style={styles.remember}>
            <Icon name="sparkle" size={17} color={colors.orangeDeep} />
            <Txt variant="bodyStrong" style={styles.flex}>{exercise.explanation}</Txt>
          </View>
        </View>
      );
    case 'trace':
      return <TraceView exercise={exercise} draft={draft?.type === 'trace' ? draft : null} locked={locked} onDraft={onDraft} />;
    case 'complexity':
      return <ComplexityView exercise={exercise} draft={draft?.type === 'complexity' ? draft : null} locked={locked} onDraft={onDraft} />;
    case 'visual_sort':
      return <VisualSortView exercise={exercise} draft={draft?.type === 'visual_sort' ? draft : null} locked={locked} onDraft={onDraft} onDragging={onDragging} />;
    case 'parsons':
      return <ParsonsView exercise={exercise} draft={draft?.type === 'parsons' ? draft : null} locked={locked} onDraft={onDraft} onDragging={onDragging} />;
    case 'fill_blank':
      return <FillBlankView exercise={exercise} draft={draft?.type === 'fill_blank' ? draft : null} locked={locked} onDraft={onDraft} />;
    case 'spot_bug':
      return <SpotBugView exercise={exercise} draft={draft?.type === 'spot_bug' ? draft : null} locked={locked} onDraft={onDraft} />;
  }
}

const styles = StyleSheet.create({
  stack: { gap: space.md },
  flex: { flex: 1 },
  lead: { fontSize: 15.5, lineHeight: 24 },
  dim: { opacity: 0.4 },
  remember: { flexDirection: 'row', gap: 8, alignItems: 'center', padding: 12, borderRadius: radii.md, backgroundColor: colors.peach },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { minWidth: 72, minHeight: 46, paddingHorizontal: 16, flexGrow: 1, alignItems: 'center', justifyContent: 'center', borderRadius: radii.md, borderWidth: 1.5, borderColor: colors.hairline, backgroundColor: colors.white },
  optionOn: { backgroundColor: colors.charcoal, borderColor: colors.charcoal },
  optionMono: { fontSize: 14 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 40 },
  stepButton: { flexDirection: 'row', alignItems: 'center', gap: 6, height: 40, paddingHorizontal: 14, borderRadius: 20, backgroundColor: colors.yellowSoft },
  stepIcon: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  input: {
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: radii.md,
    borderWidth: 1.5,
    borderColor: colors.violet,
    color: colors.ink,
    backgroundColor: colors.white,
    fontFamily: Platform.select({ ios: 'Menlo', android: 'monospace', default: fonts.medium }),
    fontSize: 15,
  },
});
