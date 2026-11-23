import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useDsaT } from '@/i18n/dsa-strings';
import { useAppStore } from '@/state/app-store';
import { colors, fonts, radii } from '@/theme/tokens';
import type { VisualFrame } from '@/types/dsa';

const FRAME_MS = 1400;

function Control({ icon, label, disabled, onPress, dark }: { icon: IconName; label: string; disabled?: boolean; onPress: () => void; dark: boolean }) {
  const tint = dark ? colors.white : colors.ink;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={onPress}
      style={[styles.control, { backgroundColor: dark ? colors.slate : colors.surfaceAlt, opacity: disabled ? 0.35 : 1 }]}>
      <Icon name={icon} size={17} color={tint} />
    </Pressable>
  );
}

/** Plays a small array animation. Reduce motion leaves it on manual steps. */
export function FramePlayer({ frames, dark = false }: { frames: VisualFrame[]; dark?: boolean }) {
  const t = useDsaT();
  const { state } = useAppStore();
  const still = state.settings.reduceMotion;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(!still && frames.length > 1);
  const last = frames.length - 1;
  const running = playing && !still && index < last;

  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setIndex((i) => Math.min(i + 1, last)), FRAME_MS);
    return () => clearTimeout(timer);
  }, [running, index, last]);

  const frame = frames[Math.min(index, last)];
  if (!frame) return null;
  const fg = dark ? colors.white : colors.ink;
  const step = (next: number) => {
    setPlaying(false);
    setIndex(next);
  };

  return (
    <View style={[styles.wrap, { backgroundColor: dark ? colors.graphite : colors.lilacSoft }]}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.cells}>
        {frame.cells.map((cell, i) => {
          const active = frame.active?.includes(i);
          const done = frame.done?.includes(i);
          return (
            <View
              key={`${i}-${cell}`}
              style={[
                styles.cell,
                { backgroundColor: dark ? colors.charcoal : colors.white, borderColor: dark ? colors.slate : colors.lilacLine },
                done && { backgroundColor: dark ? '#26382E' : colors.greenSoft, borderColor: colors.green },
                active && { backgroundColor: colors.orange, borderColor: colors.orangeDeep },
              ]}>
              <Txt style={styles.cellText} color={active ? colors.ink : fg}>{cell}</Txt>
            </View>
          );
        })}
      </ScrollView>
      <Txt variant="bodyStrong" color={fg} accessibilityLiveRegion="polite">{frame.note}</Txt>
      {!!frame.table?.length && (
        <View style={styles.table}>
          {frame.table.map((row) => (
            <View key={row.label} style={[styles.tableRow, { backgroundColor: dark ? colors.charcoal : colors.white }]}>
              <Txt variant="mono" color={dark ? colors.orangeSoft : colors.orangeDeep}>{row.label}</Txt>
              <Txt variant="mono" color={fg}>{row.value}</Txt>
            </View>
          ))}
        </View>
      )}
      {frames.length > 1 && (
        <View style={styles.controls}>
          <Control dark={dark} icon="chevronLeft" label={t('previous')} disabled={index === 0} onPress={() => step(index - 1)} />
          <Txt variant="small" color={dark ? colors.subtle : colors.muted} style={styles.count}>{`${index + 1} / ${frames.length}`}</Txt>
          <Control dark={dark} icon="chevronRight" label={t('next')} disabled={index >= last} onPress={() => step(index + 1)} />
          <Control dark={dark} icon="refresh" label={t('replay')} onPress={() => { setIndex(0); setPlaying(!still); }} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10, padding: 14, borderRadius: radii.md },
  cells: { gap: 6, paddingVertical: 2 },
  cell: { minWidth: 40, height: 42, paddingHorizontal: 8, borderRadius: 10, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center' },
  cellText: { fontFamily: fonts.bold, fontSize: 15, lineHeight: 19 },
  table: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  tableRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 9, paddingVertical: 4, borderRadius: 8 },
  controls: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  control: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  count: { minWidth: 44, textAlign: 'center' },
});
