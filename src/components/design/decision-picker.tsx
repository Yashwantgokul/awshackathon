import { Pressable, StyleSheet, View } from 'react-native';

import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import type { DesignDecision } from '@/types/design';
import { formatCost } from '@/utils/design';

type Props = {
  decision: DesignDecision;
  value: string;
  onChange: (option: string) => void;
};

export function DecisionPicker({ decision, value, onChange }: Props) {
  return (
    <View style={{ gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel={decision.title}>
      <View style={{ gap: 2 }}>
        <Txt variant="h3">{decision.title}</Txt>
        <Txt variant="small" color={colors.muted}>
          {decision.help}
        </Txt>
      </View>
      <View style={styles.options}>
        {decision.options.map((option) => {
          const on = option.id === value;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${option.label}. ${option.detail}. ${option.costPerHour ? formatCost(option.costPerHour) : 'No extra cost'}`}
              onPress={() => onChange(option.id)}
              style={[styles.option, on && styles.optionOn]}>
              <Txt variant="title" color={on ? colors.white : colors.ink}>
                {option.label}
              </Txt>
              <Txt variant="small" color={on ? '#D8D7DE' : colors.muted} style={{ fontSize: 11.5, lineHeight: 15 }}>
                {option.detail}
              </Txt>
              <Txt variant="label" color={on ? colors.orangeSoft : colors.violetDeep} style={{ fontSize: 11.5 }}>
                {option.costPerHour ? formatCost(option.costPerHour) : 'No cost'}
              </Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 100,
    minHeight: 92,
    gap: 3,
    padding: 11,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  optionOn: { backgroundColor: colors.charcoal },
});
