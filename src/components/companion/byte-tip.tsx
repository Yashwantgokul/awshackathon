import { router, type Href } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useAppStore, useProgress } from '@/state/app-store';
import { colors, radii } from '@/theme/tokens';

import { Byte, type ByteMood, type BytePose } from './byte';

type Tip = { line: string; pose: BytePose; mood: ByteMood; href?: Href; action?: string };

/** One short, useful line from Byte, based on what the student has done today. */
export function useByteTip(): Tip {
  const { state } = useAppStore();
  const { streak, xp, level } = useProgress();
  const toNext = level.next ? level.next - xp : null;

  if (state.today.lessons > 0) {
    return { line: `Nice work today! Your daily quests are waiting for you.`, pose: 'cheer', mood: 'excited', href: '/progress', action: 'See quests' };
  }
  if (toNext !== null && toNext <= 100) {
    return { line: `Only ${toNext} XP to level ${level.index + 1}. One lesson could do it!`, pose: 'point', mood: 'excited', href: '/learn', action: 'Pick a lesson' };
  }
  if (streak > 0) {
    return { line: `${streak}-day streak! One lesson today keeps it alive.`, pose: 'wave', mood: 'happy', href: '/learn', action: 'Start a lesson' };
  }
  return { line: `Hi! Ready for a five-minute lesson?`, pose: 'wave', mood: 'happy', href: '/learn', action: 'Let’s go' };
}

/** Byte beside a speech bubble. Tapping it goes to the suggested next step. */
export function ByteTip({ tip }: { tip?: Tip }) {
  const own = useByteTip();
  const t = tip ?? own;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Byte says: ${t.line}`}
      onPress={() => t.href && router.push(t.href)}
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.92 }]}>
      <View style={styles.byte}>
        <Byte size={92} pose={t.pose} mood={t.mood} />
      </View>
      <View style={styles.bubble}>
        <View style={styles.tail} />
        <Txt variant="small" color={colors.ink} style={{ fontSize: 14, lineHeight: 20, fontFamily: 'PlusJakartaSans_600SemiBold' }}>
          {t.line}
        </Txt>
        {t.action && (
          <View style={styles.action}>
            <Txt variant="label" color={colors.violetDeep} style={{ fontSize: 12.5 }}>
              {t.action}
            </Txt>
            <Icon name="arrowRight" size={14} color={colors.violetDeep} strokeWidth={2.4} />
          </View>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  byte: { width: 92, height: 92, marginLeft: -4 },
  bubble: { flex: 1, gap: 6, padding: 14, borderRadius: radii.lg, borderTopLeftRadius: 6, backgroundColor: colors.lilacSoft },
  tail: { position: 'absolute', left: -6, top: 26, width: 12, height: 12, backgroundColor: colors.lilacSoft, transform: [{ rotate: '45deg' }] },
  action: { flexDirection: 'row', alignItems: 'center', gap: 4 },
});
