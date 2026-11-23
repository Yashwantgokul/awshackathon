import { StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import type { LabTask } from '@/types/lab';

/** The practical exercise brief shown in lessons, the workspace and verification. */
export function TaskCard({ task, compact }: { task: LabTask; compact?: boolean }) {
  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={styles.icon}>
          <Icon name="task" size={20} color={colors.ink} strokeWidth={2} />
        </View>
        <View style={{ flex: 1 }}>
          <Txt variant="kicker" color={colors.orangeDeep}>
            PRACTICAL TASK
          </Txt>
          <Txt variant="h3">{task.goal}</Txt>
        </View>
      </View>
      {!compact && (
        <View style={styles.steps}>
          {task.instructions.map((step, i) => (
            <View key={step} style={styles.step}>
              <Txt variant="label" color={colors.orangeDeep} style={styles.num}>
                {i + 1}
              </Txt>
              <Txt variant="body" style={{ flex: 1 }}>
                {step}
              </Txt>
            </View>
          ))}
        </View>
      )}
      <View style={styles.hint}>
        <Icon name="info" size={16} color={colors.muted} />
        <Txt variant="small" color={colors.muted} style={{ flex: 1 }}>
          {task.hint}
        </Txt>
      </View>
      {task.secret && !compact && (
        <View style={styles.secret}>
          <Icon name="sparkle" size={16} color={colors.yellow} />
          <Txt variant="small" color={colors.white} style={{ flex: 1 }}>
            <Txt variant="label" color={colors.yellow} style={{ fontSize: 12.5 }}>
              Secret mission:{' '}
            </Txt>
            {task.secret}
          </Txt>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  secret: { flexDirection: 'row', alignItems: 'flex-start', gap: 8, padding: 12, borderRadius: 14, backgroundColor: colors.charcoal },
  card: {
    gap: 14,
    padding: 16,
    borderRadius: radii.xl,
    backgroundColor: colors.peach,
    borderWidth: 1.5,
    borderColor: colors.peachLine,
  },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.orange,
    alignItems: 'center',
    justifyContent: 'center',
  },
  steps: { gap: 10 },
  step: { flexDirection: 'row', gap: 10 },
  num: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.white, textAlign: 'center', lineHeight: 22, overflow: 'hidden' },
  hint: { flexDirection: 'row', gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.peachLine },
});
