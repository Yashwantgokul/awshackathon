import { StyleSheet, View } from 'react-native';

import { Txt } from '@/components/common/txt';
import { StatIcon } from '@/components/game/game-icon';
import { colors, radii } from '@/theme/tokens';

const WEEKS = 12;
const SHADES = ['#ECEBE7', '#D9D6F7', '#B3AEF0', '#8F89E4', '#6C67CF'];

/**
 * Deterministic sample history for the 11 weeks before this one, so the
 * prototype has a believable grid. The current week uses real minutes.
 */
function history(weekly: number[]): number[] {
  const past = Array.from({ length: (WEEKS - 1) * 7 }, (_, i) => {
    const n = (i * 37 + 11) % 23;
    const ramp = i / ((WEEKS - 1) * 7);
    return n < 7 - ramp * 4 ? 0 : Math.round((n % 6) * 5 * (0.5 + ramp));
  });
  return [...past, ...weekly];
}

const shade = (minutes: number) =>
  SHADES[minutes === 0 ? 0 : minutes < 8 ? 1 : minutes < 15 ? 2 : minutes < 22 ? 3 : 4];

/** GitHub-style contribution grid of minutes learned per day. */
export function LearningHeatmap({ weekly, streak }: { weekly: number[]; streak: number }) {
  const days = history(weekly);
  const active = days.filter((d) => d > 0).length;
  const total = days.reduce((a, b) => a + b, 0);
  const columns = Array.from({ length: WEEKS }, (_, w) => days.slice(w * 7, w * 7 + 7));

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Txt variant="h3">Learning heatmap</Txt>
          <Txt variant="small" color={colors.muted}>
            {active} active days · {Math.round(total / 60)} h in the last {WEEKS} weeks
          </Txt>
        </View>
        <View style={styles.streak}>
          <StatIcon name={streak > 0 ? 'streak' : 'streakOff'} size={18} />
          <Txt variant="label">{streak}</Txt>
        </View>
      </View>
      <View
        style={styles.grid}
        accessible
        accessibilityLabel={`Learning activity: ${active} active days in the last ${WEEKS} weeks`}>
        {columns.map((col, w) => (
          <View key={w} style={styles.col}>
            {col.map((m, d) => (
              <View
                key={d}
                style={[
                  styles.cell,
                  { backgroundColor: shade(m) },
                  w === WEEKS - 1 && d === col.length - 1 && styles.today,
                ]}
              />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.legend}>
        <Txt variant="small" color={colors.muted} style={styles.tiny}>
          Less
        </Txt>
        {SHADES.map((c) => (
          <View key={c} style={[styles.key, { backgroundColor: c }]} />
        ))}
        <Txt variant="small" color={colors.muted} style={styles.tiny}>
          More
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: radii.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.surface, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  streak: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    height: 30,
    paddingHorizontal: 10,
    borderRadius: 15,
    backgroundColor: colors.peach,
  },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  col: { gap: 4 },
  cell: { width: 20, height: 20, borderRadius: 5 },
  today: { borderWidth: 2, borderColor: colors.ink },
  legend: { flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end', gap: 4 },
  key: { width: 12, height: 12, borderRadius: 3 },
  tiny: { fontSize: 11 },
});
