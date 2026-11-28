import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/common/txt';
import { StatIcon } from '@/components/game/game-icon';
import { colors, radii } from '@/theme/tokens';

const WEEKS = 16;
const GAP = 3;
const LABEL_W = 22;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
/** Empty, then four steps of effort. */
const SHADES = [colors.surfaceAlt, '#FBD9BC', '#F8B98C', colors.orange, colors.orangeDeep];

const key = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const level = (minutes: number) => (minutes <= 0 ? 0 : minutes < 10 ? 1 : minutes < 20 ? 2 : minutes < 35 ? 3 : 4);

type Cell = { key: string; date: Date; minutes: number; future: boolean };

/** GitHub-style grid: one column per week, Monday at the top, today in the last column. */
export function LearningHeatmap({ history, streak }: { history: Record<string, number>; streak: number }) {
  const [width, setWidth] = useState(0);
  const [picked, setPicked] = useState<Cell | null>(null);

  const { columns, active, minutes, months } = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(today.getDate() - ((today.getDay() + 6) % 7) - (WEEKS - 1) * 7);
    const cols: Cell[][] = [];
    let days = 0;
    let total = 0;
    for (let w = 0; w < WEEKS; w += 1) {
      const col: Cell[] = [];
      for (let d = 0; d < 7; d += 1) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        const k = key(date);
        const future = date > today;
        const m = future ? 0 : (history[k] ?? 0);
        if (m > 0) {
          days += 1;
          total += m;
        }
        col.push({ key: k, date, minutes: m, future });
      }
      cols.push(col);
    }
    // A month name goes above the first column that starts a new month.
    const labels = cols.map((col, i) => (i === 0 || col[0].date.getMonth() !== cols[i - 1][0].date.getMonth() ? MONTHS[col[0].date.getMonth()] : ''));
    return { columns: cols, active: days, minutes: total, months: labels };
  }, [history]);

  const cell = width > 0 ? Math.max(10, Math.floor((width - LABEL_W - (WEEKS - 1) * GAP) / WEEKS)) : 14;
  const hours = minutes >= 60 ? `${Math.floor(minutes / 60)}h ${minutes % 60}m` : `${minutes}m`;
  const caption = picked
    ? `${DAYS[(picked.date.getDay() + 6) % 7]} ${picked.date.getDate()} ${MONTHS[picked.date.getMonth()]} · ${picked.minutes > 0 ? `${picked.minutes} min learned` : 'No learning'}`
    : 'Tap a square to see that day.';

  return (
    <View style={styles.card}>
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Txt variant="h3">Learning heatmap</Txt>
          <Txt variant="small" color={colors.muted}>
            {active} active {active === 1 ? 'day' : 'days'} · {hours} in 16 weeks
          </Txt>
        </View>
        <View style={styles.streak}>
          <StatIcon name={streak > 0 ? 'streak' : 'streakOff'} size={18} />
          <Txt variant="label">{streak}</Txt>
        </View>
      </View>

      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        <View style={{ flexDirection: 'row', paddingLeft: LABEL_W, gap: GAP, height: 16 }}>
          {months.map((m, i) => (
            <View key={i} style={{ width: cell, overflow: 'visible' }}>
              {m !== '' && (
                <Txt variant="small" color={colors.muted} numberOfLines={1} style={styles.month}>
                  {m}
                </Txt>
              )}
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: GAP, marginTop: 2 }}>
          <View style={{ width: LABEL_W - GAP, gap: GAP }}>
            {DAYS.map((d, i) => (
              <View key={d} style={{ height: cell, justifyContent: 'center' }}>
                {i % 2 === 0 && (
                  <Txt variant="small" color={colors.muted} style={styles.dayLabel}>
                    {d[0]}
                  </Txt>
                )}
              </View>
            ))}
          </View>
          {columns.map((col, w) => (
            <View key={w} style={{ gap: GAP }}>
              {col.map((c) => (
                <Pressable
                  key={c.key}
                  disabled={c.future}
                  accessibilityRole="button"
                  accessibilityLabel={`${c.key}: ${c.minutes} minutes`}
                  onPress={() => setPicked(c)}
                  style={[
                    { width: cell, height: cell, borderRadius: Math.max(3, cell / 4), backgroundColor: SHADES[level(c.minutes)] },
                    c.future && styles.future,
                    picked?.key === c.key && styles.picked,
                  ]}
                />
              ))}
            </View>
          ))}
        </View>
      </View>

      <View style={styles.foot}>
        <Txt variant="small" color={colors.ink} style={{ flex: 1, fontFamily: 'PlusJakartaSans_600SemiBold' }} numberOfLines={1}>
          {caption}
        </Txt>
        <View style={styles.legend}>
          <Txt variant="small" color={colors.muted} style={styles.legendText}>
            Less
          </Txt>
          {SHADES.map((c) => (
            <View key={c} style={[styles.key, { backgroundColor: c }]} />
          ))}
          <Txt variant="small" color={colors.muted} style={styles.legendText}>
            More
          </Txt>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, borderRadius: radii.xl, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.surface, gap: 12 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 4, height: 30, paddingHorizontal: 10, borderRadius: 15, backgroundColor: colors.peach },
  month: { fontSize: 10.5, width: 40 },
  dayLabel: { fontSize: 10 },
  future: { backgroundColor: 'transparent', borderWidth: 1, borderColor: colors.surface },
  picked: { borderWidth: 2, borderColor: colors.ink },
  foot: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  legendText: { fontSize: 10.5 },
  key: { width: 11, height: 11, borderRadius: 3 },
});
