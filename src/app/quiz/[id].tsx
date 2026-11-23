import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyState, LoadingBlocks } from '@/components/common/bits';
import { Button } from '@/components/common/button';
import { ScreenHeader } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar, ProgressRing } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { useResource } from '@/hooks/use-resource';
import { courseService } from '@/services';
import { buildLesson } from '@/services/mock/courseService';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';

type Phase = 'answering' | 'feedback' | 'finished';

const LETTERS = ['A', 'B', 'C', 'D'];

export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { actions } = useAppStore();
  const { data: quiz, loading } = useResource(() => courseService.getQuiz(id), [id]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [phase, setPhase] = useState<Phase>('answering');
  const [results, setResults] = useState<boolean[]>([]);

  if (loading && !quiz) {
    return (
      <Screen>
        <ScreenHeader icon="close" />
        <View style={{ height: space.lg }} />
        <LoadingBlocks />
      </Screen>
    );
  }
  if (!quiz) {
    return (
      <Screen>
        <ScreenHeader icon="close" />
        <EmptyState icon="target" title="Quiz not found" body="This quiz is not available right now." action="Back to Learn" onAction={() => router.replace('/learn')} />
      </Screen>
    );
  }

  const total = quiz.questions.length;
  const question = quiz.questions[index];
  const correct = results.filter(Boolean).length;
  const score = Math.round((correct / total) * 100);

  const submit = () => {
    if (selected === null) return;
    setResults((r) => [...r, selected === question.answer]);
    setPhase('feedback');
  };
  const next = () => {
    if (index === total - 1) return setPhase('finished');
    setIndex(index + 1);
    setSelected(null);
    setPhase('answering');
  };
  const retry = () => {
    setIndex(0);
    setSelected(null);
    setResults([]);
    setPhase('answering');
  };
  const claim = () => {
    const lesson = buildLesson(quiz.lessonId);
    actions.completeLesson(quiz.lessonId, lesson?.xp ?? 40, score);
    router.replace('/complete');
  };

  if (phase === 'finished') {
    const passed = score >= 60;
    return (
      <Screen
        footer={
          <>
            <Button label={passed ? 'Collect XP' : 'Finish anyway'} iconRight="arrowRight" onPress={claim} />
            <Button label="Try again" variant="secondary" icon="refresh" onPress={retry} />
          </>
        }>
        <ScreenHeader icon="close" />
        <View style={styles.result}>
          <Byte size={120} pose={passed ? 'cheer' : 'idle'} mood={score === 100 ? 'excited' : passed ? 'happy' : 'thinking'} />
          <ProgressRing size={168} ratio={correct / total} stroke={10} color={passed ? colors.orange : colors.lavender} track={colors.surface}>
            <Txt variant="display" style={{ fontSize: 42, lineHeight: 46 }}>
              {score}%
            </Txt>
            <Txt variant="small" color={colors.muted}>
              {correct} of {total} correct
            </Txt>
          </ProgressRing>
          <Txt variant="h1" align="center">
            {score === 100 ? 'Perfect score!' : passed ? 'Nicely done!' : 'Good effort'}
          </Txt>
          <Txt variant="body" color={colors.muted} align="center" style={{ maxWidth: 300 }}>
            {passed
              ? 'You understand the key ideas. Collect your XP and keep going.'
              : 'Review the explanations and try once more. Every attempt builds memory.'}
          </Txt>
          <View style={styles.breakdown}>
            {quiz.questions.map((q, i) => (
              <View key={q.id} style={styles.breakdownRow}>
                <View style={[styles.mark, { backgroundColor: results[i] ? colors.green : colors.red }]}>
                  <Icon name={results[i] ? 'check' : 'close'} size={12} color={colors.white} strokeWidth={3} />
                </View>
                <Txt variant="small" style={{ flex: 1 }} numberOfLines={1}>
                  {q.prompt}
                </Txt>
              </View>
            ))}
          </View>
        </View>
      </Screen>
    );
  }

  const isCorrect = selected === question.answer;

  return (
    <Screen
      scroll={false}
      footer={
        phase === 'answering' ? (
          <Button label="Check answer" onPress={submit} disabled={selected === null} />
        ) : (
          <Button
            label={index === total - 1 ? 'See my score' : 'Next question'}
            iconRight="arrowRight"
            variant={isCorrect ? 'primary' : 'accent'}
            onPress={next}
          />
        )
      }>
      <ScreenHeader icon="close" title={quiz.title} right={<View style={{ width: 46 }} />} />
      <View style={styles.progress}>
        <Txt variant="label" color={colors.muted}>
          Question {index + 1} of {total}
        </Txt>
        <ProgressBar ratio={(index + (phase === 'feedback' ? 1 : 0)) / total} color={colors.orange} />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Txt variant="h1" style={{ fontSize: 24, lineHeight: 30 }}>
          {question.prompt}
        </Txt>

        <View style={{ gap: 10 }} accessibilityRole="radiogroup">
          {question.options.map((option, i) => {
            const chosen = selected === i;
            const reveal = phase === 'feedback';
            const right = reveal && i === question.answer;
            const wrong = reveal && chosen && !right;
            const bg = right ? colors.greenSoft : wrong ? colors.redSoft : chosen ? colors.charcoal : colors.surface;
            const fg = chosen && !reveal ? colors.white : colors.ink;
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ checked: chosen, disabled: reveal }}
                disabled={reveal}
                onPress={() => setSelected(i)}
                style={[
                  styles.option,
                  { backgroundColor: bg },
                  right && { borderColor: colors.green },
                  wrong && { borderColor: colors.red },
                ]}>
                <View
                  style={[
                    styles.letter,
                    { backgroundColor: chosen && !reveal ? colors.orange : colors.white },
                    right && { backgroundColor: colors.green },
                    wrong && { backgroundColor: colors.red },
                  ]}>
                  {right || wrong ? (
                    <Icon name={right ? 'check' : 'close'} size={15} color={colors.white} strokeWidth={3} />
                  ) : (
                    <Txt variant="label">{LETTERS[i]}</Txt>
                  )}
                </View>
                <Txt variant="bodyStrong" color={fg} style={{ flex: 1 }}>
                  {option}
                </Txt>
              </Pressable>
            );
          })}
        </View>

        {phase === 'feedback' && (
          <View style={[styles.feedback, styles.feedbackRow, { backgroundColor: isCorrect ? colors.greenSoft : colors.peach }]}>
            <Byte size={84} pose={isCorrect ? 'cheer' : 'idle'} mood={isCorrect ? 'excited' : 'thinking'} />
            <View style={{ flex: 1, gap: 6 }}>
              <View style={styles.feedbackHead}>
                <Icon name={isCorrect ? 'sparkle' : 'info'} size={18} color={isCorrect ? colors.green : colors.orangeDeep} />
                <Txt variant="title" color={isCorrect ? colors.green : colors.orangeDeep}>
                  {isCorrect ? 'Correct!' : 'Not quite'}
                </Txt>
              </View>
              <Txt variant="body">{question.explanation}</Txt>
            </View>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  progress: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: 8 },
  content: { paddingHorizontal: space.gutter, paddingTop: space.xl, paddingBottom: space.xxl, gap: space.xl },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 60,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.lg,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  letter: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  feedback: { padding: 16, borderRadius: radii.lg, gap: 6 },
  feedbackRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, paddingLeft: 6 },
  feedbackHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  result: { alignItems: 'center', gap: space.lg, paddingHorizontal: space.gutter, paddingTop: space.xl },
  breakdown: { alignSelf: 'stretch', gap: 8, padding: 14, borderRadius: radii.lg, backgroundColor: colors.surface },
  breakdownRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  mark: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
});
