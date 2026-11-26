import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon, type IconName } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import type { RcaEvidence, RcaEvidenceKind, RcaMetric } from '@/types/rca';

const kindLook: Record<RcaEvidenceKind, { icon: IconName; bg: string; fg: string; label: string }> = {
  alert: { icon: 'bell', bg: colors.redSoft, fg: colors.red, label: 'ALERT' },
  logs: { icon: 'list', bg: colors.lilacSoft, fg: colors.violetDeep, label: 'LOGS' },
  metric: { icon: 'chart', bg: colors.greenSoft, fg: colors.green, label: 'METRIC' },
  deploy: { icon: 'layers', bg: colors.peach, fg: colors.orangeDeep, label: 'CHANGE' },
  config: { icon: 'settings', bg: colors.yellowSoft, fg: '#8A6A12', label: 'CONFIG' },
  command: { icon: 'terminal', bg: colors.surfaceAlt, fg: colors.ink, label: 'COMMAND' },
};

function lineColor(line: string) {
  if (line.startsWith('+ ')) return '#7FD9A6';
  if (line.startsWith('- ')) return '#FF8A7F';
  return '#E7E6EE';
}

function MetricBars({ metric }: { metric: RcaMetric }) {
  const max = Math.max(...metric.values, 1);
  const last = metric.values[metric.values.length - 1];
  return (
    <View style={styles.panel} accessibilityLabel={`Chart from ${metric.from} to ${metric.to}. Values: ${metric.values.join(', ')} ${metric.unit}`}>
      <View style={styles.metricHead}>
        <Txt variant="small" color={colors.subtle}>
          Peak {max.toLocaleString()} {metric.unit}
        </Txt>
        <Txt variant="small" color={colors.white}>
          Now {last.toLocaleString()}
        </Txt>
      </View>
      <View style={styles.bars}>
        {metric.values.map((value, i) => (
          <View key={`${i}-${value}`} style={styles.barSlot}>
            <View
              style={[
                styles.bar,
                {
                  height: `${Math.max(4, (value / max) * 100)}%`,
                  backgroundColor: metric.marker !== undefined && i >= metric.marker ? colors.orange : colors.lavender,
                },
              ]}
            />
          </View>
        ))}
      </View>
      <View style={styles.metricHead}>
        <Txt variant="small" color={colors.subtle}>
          {metric.from}
        </Txt>
        <Txt variant="small" color={colors.subtle}>
          {metric.to}
        </Txt>
      </View>
    </View>
  );
}

type Props = {
  evidence: RcaEvidence;
  open: boolean;
  viewed: boolean;
  pinned: boolean;
  pinsFull: boolean;
  onToggle: () => void;
  onPin: () => void;
};

/** One expandable clue. Students read it, then decide whether it proves the cause. */
export function EvidenceCard({ evidence, open, viewed, pinned, pinsFull, onToggle, onPin }: Props) {
  const look = kindLook[evidence.kind];
  const pinDisabled = pinsFull && !pinned;
  return (
    <View style={[styles.card, pinned && styles.cardPinned]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`${evidence.title}${pinned ? ', pinned' : ''}`}
        onPress={onToggle}
        style={styles.head}>
        <View style={[styles.kindIcon, { backgroundColor: look.bg }]}>
          <Icon name={look.icon} size={18} color={look.fg} />
        </View>
        <View style={{ flex: 1, gap: 1 }}>
          <Txt variant="kicker" color={colors.muted}>
            {look.label}
          </Txt>
          <Txt variant="title" numberOfLines={1}>
            {evidence.title}
          </Txt>
        </View>
        {pinned ? (
          <View style={styles.pinnedDot}>
            <Icon name="check" size={12} color={colors.ink} strokeWidth={3} />
          </View>
        ) : (
          !viewed && <View style={styles.unread} />
        )}
        <Icon name={open ? 'chevronDown' : 'chevronRight'} size={16} color={colors.muted} />
      </Pressable>

      {open && (
        <View style={styles.body}>
          <Txt variant="small" color={colors.muted} numberOfLines={2}>
            {evidence.source}
          </Txt>
          {evidence.metric && <MetricBars metric={evidence.metric} />}
          {evidence.lines && (
            <View style={styles.panel}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View>
                  {evidence.lines.map((line, i) => (
                    <Txt key={`${i}-${line}`} variant="mono" selectable color={lineColor(line)} style={styles.line}>
                      {line}
                    </Txt>
                  ))}
                </View>
              </ScrollView>
            </View>
          )}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: pinned, disabled: pinDisabled }}
            disabled={pinDisabled}
            onPress={onPin}
            style={[styles.pin, pinned ? styles.pinOn : styles.pinOff, pinDisabled && { opacity: 0.45 }]}>
            <Icon name={pinned ? 'check' : 'plus'} size={16} color={colors.ink} strokeWidth={2.6} />
            <Txt variant="label">{pinned ? 'Pinned as proof' : pinDisabled ? 'Pin limit reached' : 'Pin as proof'}</Txt>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: radii.md, backgroundColor: colors.surface, borderWidth: 2, borderColor: 'transparent' },
  cardPinned: { borderColor: colors.yellow, backgroundColor: '#FFFBEC' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 10, minHeight: 60 },
  kindIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  unread: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.orange },
  pinnedDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: colors.yellow, alignItems: 'center', justifyContent: 'center' },
  body: { paddingHorizontal: 10, paddingBottom: 10, gap: 8 },
  panel: { padding: 12, borderRadius: 14, backgroundColor: colors.night, gap: 8 },
  line: { fontSize: 12, lineHeight: 18 },
  metricHead: { flexDirection: 'row', justifyContent: 'space-between' },
  bars: { flexDirection: 'row', alignItems: 'flex-end', gap: 5, height: 84 },
  barSlot: { flex: 1, height: '100%', justifyContent: 'flex-end' },
  bar: { borderRadius: 4, width: '100%' },
  pin: { height: 44, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  pinOff: { backgroundColor: colors.white, borderWidth: 1.5, borderColor: colors.hairline },
  pinOn: { backgroundColor: colors.yellow },
});
