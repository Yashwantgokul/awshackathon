import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';

type Props = {
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
  /** Called once the student has got it right, or has used both tries. */
  onSolved: () => void;
};

const LETTERS = ['A', 'B', 'C', 'D', 'E'];

/**
 * A quick check in the middle of a lesson. One wrong answer says "try again" without giving the
 * answer away; a second wrong answer shows it. Either way the student learns why before moving on.
 */
export function ExerciseCard({ prompt, options, answer, explanation, onSolved }: Props) {
  const [picked, setPicked] = useState<number | null>(null);
  const [misses, setMisses] = useState(0);
  const correct = picked === answer;
  const revealed = correct || misses >= 2;

  const choose = (i: number) => {
    if (revealed) return;
    setPicked(i);
    if (i === answer) onSolved();
    else {
      const next = misses + 1;
      setMisses(next);
      if (next >= 2) onSolved();
    }
  };

  return (
    <View style={styles.card} accessibilityRole="radiogroup" accessibilityLabel={prompt}>
      <View style={styles.head}>
        <Icon name="target" size={15} color={colors.violetDeep} strokeWidth={2.2} />
        <Txt variant="kicker" color={colors.violetDeep}>
          QUICK CHECK
        </Txt>
      </View>
      <Txt variant="h3">{prompt}</Txt>
      <View style={{ gap: 8 }}>
        {options.map((option, i) => {
          const isPicked = picked === i;
          const showRight = revealed && i === answer;
          const showWrong = isPicked && !correct && i !== answer;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: isPicked, disabled: revealed }}
              onPress={() => choose(i)}
              style={({ pressed }) => [styles.option, showRight && styles.right, showWrong && styles.wrong, pressed && !revealed && { opacity: 0.85 }]}>
              <View style={[styles.letter, showRight && { backgroundColor: colors.green }, showWrong && { backgroundColor: colors.red }]}>
                {showRight ? (
                  <Icon name="check" size={14} color={colors.white} strokeWidth={3} />
                ) : showWrong ? (
                  <Icon name="close" size={14} color={colors.white} strokeWidth={3} />
                ) : (
                  <Txt variant="label" color={colors.ink} style={{ fontSize: 12 }}>
                    {LETTERS[i]}
                  </Txt>
                )}
              </View>
              <Txt variant="body" style={{ flex: 1, fontSize: 14.5, lineHeight: 20 }}>
                {option}
              </Txt>
            </Pressable>
          );
        })}
      </View>
      {picked !== null && !revealed && (
        <Txt variant="label" color={colors.red} accessibilityRole="alert">
          Not quite. Have another look and try again.
        </Txt>
      )}
      {revealed && (
        <View style={[styles.why, correct ? { backgroundColor: colors.greenSoft } : { backgroundColor: colors.yellowSoft }]}>
          <Txt variant="label" color={correct ? colors.green : '#8A6A12'}>
            {correct ? 'Correct!' : 'Here is the answer'}
          </Txt>
          <Txt variant="small" color={colors.ink}>
            {explanation}
          </Txt>
        </View>
      )}
      {picked === null && (
        <Txt variant="small" color={colors.muted}>
          Pick an answer to continue.
        </Txt>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12, padding: 16, borderRadius: radii.xl, backgroundColor: colors.lilacSoft },
  head: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, padding: 10, borderRadius: radii.md, backgroundColor: colors.white, borderWidth: 2, borderColor: 'transparent' },
  right: { borderColor: colors.green, backgroundColor: colors.greenSoft },
  wrong: { borderColor: colors.red, backgroundColor: colors.redSoft },
  letter: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface },
  why: { gap: 2, padding: 12, borderRadius: radii.md },
});
