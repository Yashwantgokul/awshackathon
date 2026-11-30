import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Button, CircleButton } from '@/components/common/button';
import { goBack } from '@/components/common/header';
import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { PixelConfetti } from '@/components/game/rewards';
import { useDsaT } from '@/i18n/dsa-strings';
import { useAppStore } from '@/state/app-store';
import { colors, radii, space } from '@/theme/tokens';
import type { DsaReward, Exercise, ExerciseAnswer, ExerciseResult } from '@/types/dsa';

import { draftReady, ExerciseView, initialDraft } from './exercise-view';
import { RewardStats } from './reward-card';
import { EnergyPill } from './wallet';

/** What a quest plugs into the shared lesson player. */
export type LessonQuest = {
  /** Shown in the activity log, such as "DSA Quest". */
  name: string;
  home: '/dsa' | '/sql';
  submitExercise: (id: string, answer: ExerciseAnswer) => Promise<ExerciseResult>;
  finishLesson: (lessonId: string, mistakes: number) => Promise<DsaReward>;
  chargeWrongAnswer: () => Promise<void>;
  nextAfter: (lessonId: string) => { title: string; open: () => void } | null;
};

type PlayableLesson = { id: string; title: string; exercises: Exercise<unknown>[] };

/** Plays one lesson: exercises in a row, wrong ones come back at the end. */
export function LessonPlayer({ lesson, quest }: { lesson: PlayableLesson; quest: LessonQuest }) {
  const t = useDsaT();
  const insets = useSafeAreaInsets();
  const { state, actions } = useAppStore();
  const [queue, setQueue] = useState<Exercise<unknown>[]>(lesson.exercises);
  const [position, setPosition] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [draft, setDraft] = useState<ExerciseAnswer | null>(() => initialDraft(lesson.exercises[0]));
  const [feedback, setFeedback] = useState<ExerciseResult | null>(null);
  const [checking, setChecking] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [mistakes, setMistakes] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [reward, setReward] = useState<DsaReward | null>(null);

  const exercise = queue[position];
  const total = lesson.exercises.length;
  const finalId = lesson.exercises[total - 1].id;
  const isConcept = exercise?.type === 'concept';

  const finish = async (wrong: number) => {
    const result = await quest.finishLesson(lesson.id, wrong);
    actions.applyDsaReward(result, quest.name);
    setReward(result);
  };

  const advance = (retry: boolean) => {
    const nextQueue = retry ? [...queue, exercise] : queue;
    if (retry) setQueue(nextQueue);
    const nextPosition = position + 1;
    setFeedback(null);
    if (nextPosition >= nextQueue.length) {
      void finish(mistakes);
      return;
    }
    setPosition(nextPosition);
    setAttempt((n) => n + 1);
    setDraft(initialDraft(nextQueue[nextPosition]));
  };

  const check = async () => {
    if (!exercise || !draft || checking) return;
    setChecking(true);
    try {
      const result = await quest.submitExercise(exercise.id, draft);
      setFeedback(result);
      if (result.correct) setCleared((n) => n + 1);
      else if (!result.invalid) {
        setMistakes((n) => n + 1);
        if (exercise.id === finalId) await quest.chargeWrongAnswer();
      }
    } catch (error) {
      setFeedback({ correct: false, invalid: true, explanation: '', detail: error instanceof Error ? error.message : t('internalError') });
    } finally {
      setChecking(false);
    }
  };

  const onPrimary = () => {
    if (feedback) {
      if (feedback.invalid) setFeedback(null);
      else advance(!feedback.correct);
      return;
    }
    if (isConcept) {
      setCleared((n) => n + 1);
      advance(false);
      return;
    }
    void check();
  };

  if (reward) {
    const next = quest.nextAfter(lesson.id);
    return (
      <View style={styles.flex}>
        <Screen
          footer={
            <>
              {next && <Button label={`${t('nextStep')}: ${next.title}`} iconRight="arrowRight" variant="accent" onPress={next.open} />}
              <Button label={t('backToPath')} variant={next ? 'secondary' : 'primary'} onPress={() => router.replace(quest.home)} />
            </>
          }>
          <View style={styles.done}>
            <View style={styles.doneIcon}>
              <Icon name="check" size={38} color={colors.white} strokeWidth={2.6} />
            </View>
            <Txt variant="h1" align="center">{t('lessonDone')}</Txt>
            <Txt variant="body" color={colors.muted} align="center">{lesson.title}</Txt>
            <RewardStats reward={reward} streak={state.streak} />
          </View>
        </Screen>
        <PixelConfetti />
      </View>
    );
  }

  if (!exercise) return null;
  const canPress = feedback ? true : isConcept || draftReady(draft);
  const label = feedback ? (feedback.invalid ? t('tryAgain') : t('continue')) : isConcept ? t('continue') : checking ? t('checking') : t('check');
  const tone = feedback ? (feedback.correct ? styles.good : feedback.invalid ? styles.warn : styles.bad) : null;
  const toneColor = feedback?.correct ? colors.green : feedback?.invalid ? '#8A6A12' : colors.red;

  return (
    <View style={[styles.root, { paddingTop: insets.top + space.sm }]}>
      <View style={styles.top}>
        <CircleButton icon="close" label={t('leave')} size={40} onPress={() => setLeaving(true)} />
        <View style={styles.flex}>
          <ProgressBar ratio={Math.min(1, cleared / total)} color={colors.orange} height={9} />
        </View>
        <EnergyPill />
      </View>

      <ScrollView style={styles.flex} scrollEnabled={!dragging} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.body}>
        <ExerciseView key={`${exercise.id}-${attempt}`} exercise={exercise} draft={draft} locked={!!feedback || checking} onDraft={setDraft} onDragging={setDragging} />
      </ScrollView>

      <View style={[styles.footer, tone, { paddingBottom: Math.max(insets.bottom, space.lg) }]}>
        {feedback && (
          <View style={styles.feedback} accessibilityLiveRegion="assertive">
            <View style={styles.feedbackHead}>
              <Icon name={feedback.correct ? 'check' : 'info'} size={19} color={toneColor} strokeWidth={2.4} />
              <Txt variant="h3" color={toneColor}>{feedback.correct ? t('correct') : feedback.invalid ? t('tryAgain') : t('notQuite')}</Txt>
            </View>
            {!!feedback.detail && <Txt variant="small" color={colors.ink}>{feedback.detail}</Txt>}
            {!feedback.invalid && <Txt variant="body">{feedback.explanation}</Txt>}
          </View>
        )}
        <Button label={label} loading={checking} disabled={!canPress} variant={feedback?.correct ? 'primary' : 'accent'} onPress={onPrimary} />
      </View>

      <Modal visible={leaving} transparent animationType="fade" onRequestClose={() => setLeaving(false)}>
        <View style={styles.backdrop}>
          <View style={styles.dialog}>
            <Txt variant="h2" align="center">{t('leaveLesson')}</Txt>
            <Txt variant="body" color={colors.muted} align="center">{t('leaveBody')}</Txt>
            <Button label={t('stay')} onPress={() => setLeaving(false)} />
            <Button label={t('leave')} variant="secondary" onPress={() => { setLeaving(false); goBack(quest.home); }} />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.canvas },
  flex: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.gutter, paddingBottom: space.sm },
  body: { width: '100%', maxWidth: 640, alignSelf: 'center', padding: space.gutter, paddingBottom: space.xxl },
  footer: { gap: space.md, paddingHorizontal: space.gutter, paddingTop: space.md, borderTopWidth: 1, borderTopColor: colors.surfaceAlt, backgroundColor: colors.white },
  good: { backgroundColor: colors.greenSoft, borderTopColor: colors.greenSoft },
  bad: { backgroundColor: colors.redSoft, borderTopColor: colors.redSoft },
  warn: { backgroundColor: colors.yellowSoft, borderTopColor: colors.yellowSoft },
  feedback: { gap: 4 },
  feedbackHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  done: { gap: space.md, paddingHorizontal: space.gutter, paddingTop: space.xxl, width: '100%', maxWidth: 520, alignSelf: 'center' },
  doneIcon: { width: 76, height: 76, borderRadius: 38, alignSelf: 'center', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.green },
  backdrop: { flex: 1, justifyContent: 'center', padding: space.xl, backgroundColor: 'rgba(13,13,15,0.6)' },
  dialog: { gap: space.md, padding: space.xl, borderRadius: radii.xl, backgroundColor: colors.white },
});
