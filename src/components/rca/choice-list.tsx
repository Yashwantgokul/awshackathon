import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import type { RcaChoice } from '@/types/rca';

type Props = {
  title: string;
  hint: string;
  choices: RcaChoice[];
  selected: string | null;
  onSelect: (id: string) => void;
};

export function ChoiceList({ title, hint, choices, selected, onSelect }: Props) {
  return (
    <View style={{ gap: 10 }} accessibilityRole="radiogroup" accessibilityLabel={title}>
      <View style={{ gap: 2 }}>
        <Txt variant="h3">{title}</Txt>
        <Txt variant="small" color={colors.muted}>
          {hint}
        </Txt>
      </View>
      {choices.map((choice) => {
        const on = selected === choice.id;
        return (
          <Pressable
            key={choice.id}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            onPress={() => onSelect(choice.id)}
            style={[styles.option, on && styles.optionOn]}>
            <View style={[styles.radio, on && styles.radioOn]}>
              {on && <Icon name="check" size={13} color={colors.ink} strokeWidth={3} />}
            </View>
            <Txt variant="bodyStrong" color={on ? colors.white : colors.ink} style={{ flex: 1 }}>
              {choice.label}
            </Txt>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  optionOn: { backgroundColor: colors.charcoal },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.hairline,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { backgroundColor: colors.orange, borderColor: colors.orange },
});
