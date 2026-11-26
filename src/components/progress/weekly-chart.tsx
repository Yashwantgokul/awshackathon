import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Icon } from '@/components/common/icon';
import { Stripes } from '@/components/common/stripes';
import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import { lastSevenDays } from '@/utils/format';

type Range = 'week' | 'month';

/** The template's peach activity card with orange capsule bars; today is striped. */
export function ActivityChart({ weekly, lessonsThisWeek }: { weekly: number[]; lessonsThisWeek: number }) {
  const [range, setRange] = useState<Range>('week');
  const weekTotal = weekly.reduce((a, b) => a + b, 0);
  const series =
    range === 'week'
      ? weekly.map((v, i) => ({ label: lastSevenDays()[i], value: v, highlight: i === weekly.length - 1 }))
      : [86, 124, 71, weekTotal].map((v, i) => ({ label: i === 3 ? 'Now' : `W${i + 1}`, value: v, highlight: i === 3 }));
  const max = Math.max(...series.map((s) => s.value), 20);
  const total = series.reduce((a, b) => a + b.value, 0);

  return (
    <View style={styles.card}>
      <Svg width="360" height="380" viewBox="0 0 360 380" style={styles.deco} pointerEvents="none">
        <Path d="M-20 300c80-40 120 20 200-40s120-40 200-10" fill="none" stroke="#F5D6BF" strokeWidth="2" />
      </Svg>
      <View style={styles.head}>
        <View style={styles.icon}>
          <Icon name="chart" size={20} color={colors.white} strokeWidth={2.2} />
        </View>
        <View style={styles.toggle} accessibilityRole="tablist">
          {(['week', 'month'] as Range[]).map((r) => (
            <Pressable
              key={r}
              accessibilityRole="tab"
              accessibilityState={{ selected: range === r }}
              onPress={() => setRange(r)}
              style={[styles.toggleItem, range === r && { backgroundColor: colors.charcoal }]}>
              <Txt variant="label" color={range === r ? colors.white : colors.ink} style={{ fontSize: 12.5 }}>
                {r === 'week' ? 'Weekly' : 'Month'}
              </Txt>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.stats}>
        <View style={styles.stat}>
          <Txt variant="stat">{total}</Txt>
          <Txt variant="h3" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>
            minutes
          </Txt>
        </View>
        {range === 'week' && (
          <View style={styles.stat}>
            <Txt variant="stat">{lessonsThisWeek}</Txt>
            <Txt variant="h3" style={{ fontFamily: 'PlusJakartaSans_500Medium' }}>
              lessons
            </Txt>
          </View>
        )}
      </View>

      <View style={styles.bars}>
        {series.map((bar) => {
          const h = Math.max(44, (bar.value / max) * 176);
          if (bar.value === 0) {
            return (
              <View key={bar.label} style={styles.barCol} accessibilityLabel={`${bar.label}: no learning yet`}>
                <View style={[styles.bar, styles.barEmpty, bar.highlight && styles.barToday]} />
                <Txt variant="small" color={bar.highlight ? colors.ink : colors.muted} style={{ fontSize: 11.5 }}>
                  {bar.label}
                </Txt>
              </View>
            );
          }
          return (
            <View key={bar.label} style={styles.barCol} accessibilityLabel={`${bar.label}: ${bar.value} minutes`}>
              <View style={[styles.bar, { height: h }]}>
                {bar.highlight && <Stripes first={colors.orangeDeep} second="#E9A57E" size={6} angle={135} />}
                <View style={styles.barCap}>
                  <Txt variant="small" color={colors.white} style={styles.barValue}>
                    {bar.value}
                  </Txt>
                </View>
              </View>
              <Txt variant="small" color={bar.highlight ? colors.ink : colors.muted} style={{ fontSize: 11.5 }}>
                {bar.label}
              </Txt>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.xl,
    backgroundColor: colors.peach,
    borderWidth: 1.5,
    borderColor: colors.peachLine,
    padding: 18,
    gap: 14,
    overflow: 'hidden',
  },
  deco: { position: 'absolute', left: 0, top: 0 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  icon: { width: 46, height: 46, borderRadius: 23, backgroundColor: colors.charcoal, alignItems: 'center', justifyContent: 'center' },
  toggle: { flexDirection: 'row', padding: 4, borderRadius: 22, backgroundColor: '#F6D5BE' },
  toggleItem: { height: 36, paddingHorizontal: 15, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  stats: { flexDirection: 'row', gap: 24 },
  stat: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
  bars: { height: 210, flexDirection: 'row', alignItems: 'flex-end', gap: 4 },
  barCol: { flex: 1, alignItems: 'center', gap: 8 },
  bar: { width: '100%', maxWidth: 38, borderRadius: 19, overflow: 'hidden', backgroundColor: '#EFC3A4' },
  barEmpty: { height: 14, backgroundColor: '#F3D9C6' },
  barToday: { height: 44, backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.orangeDeep, borderStyle: 'dashed' },
  barCap: { position: 'absolute', top: 0, left: 0, right: 0, height: 38, backgroundColor: colors.orangeDeep, alignItems: 'center', justifyContent: 'center' },
  barValue: { fontFamily: 'PlusJakartaSans_700Bold', fontSize: 11.5 },
});
