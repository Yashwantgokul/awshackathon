import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';

type Props = {
  code: string;
  /** 1-based line to highlight. */
  activeLine?: number;
  /** 0-based line chosen by the student. */
  selectedLine?: number | null;
  badLine?: number | null;
  onPressLine?: (index: number) => void;
};

/** Read-only code that scrolls sideways, so phones never wrap a line. */
export function CodeBlock({ code, activeLine, selectedLine, badLine, onPressLine }: Props) {
  const lines = code.split('\n');
  return (
    <View style={styles.wrap}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.column}>
          {lines.map((line, index) => {
            const active = activeLine === index + 1;
            const selected = selectedLine === index;
            const bad = badLine === index;
            const row = (
              <View style={[styles.line, active && styles.active, selected && styles.selected, bad && styles.bad]}>
                <Txt variant="mono" color={colors.subtle} style={styles.number}>{index + 1}</Txt>
                <Txt variant="mono" color={active || selected ? colors.white : colors.surface}>{line || ' '}</Txt>
              </View>
            );
            if (!onPressLine) return <View key={index}>{row}</View>;
            return (
              <Pressable key={index} accessibilityRole="button" accessibilityLabel={`Line ${index + 1}: ${line.trim()}`} accessibilityState={{ selected }} onPress={() => onPressLine(index)}>
                {row}
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: radii.md, backgroundColor: colors.ink, overflow: 'hidden' },
  content: { padding: 10, flexGrow: 1 },
  column: { flexGrow: 1 },
  line: { flexDirection: 'row', minHeight: 30, alignItems: 'center', gap: 10, paddingHorizontal: 6, borderRadius: 6 },
  number: { width: 18, textAlign: 'right' },
  active: { backgroundColor: colors.slate },
  selected: { backgroundColor: colors.violetDeep },
  bad: { backgroundColor: colors.red },
});
