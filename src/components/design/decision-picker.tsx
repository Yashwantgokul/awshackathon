import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { colors, radii } from '@/theme/tokens';
import type { DesignDecision } from '@/types/design';
import { formatCost } from '@/utils/design';

type Props = {
  decision: DesignDecision;
  value: string;
  /** The option running on the live system right now, if there is one. */
  live?: string;
  onChange: (option: string) => void;
};

export function DecisionPicker({ decision, value, live, onChange }: Props) {
  const [why, setWhy] = useState(false);
  return (
    <View style={{ gap: 8 }} accessibilityRole="radiogroup" accessibilityLabel={decision.title}>
      <View style={{ gap: 4 }}>
        <Txt variant="h3">{decision.title}</Txt>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: why }} onPress={() => setWhy((v) => !v)} hitSlop={8} style={styles.why}>
          <Icon name="help" size={14} color={colors.violetDeep} />
          <Txt variant="label" color={colors.violetDeep} style={{ fontSize: 12.5 }}>
            {why ? 'Hide hint' : 'Why does this matter?'}
          </Txt>
        </Pressable>
        {why && (
          <Txt variant="small" color={colors.muted}>
            {decision.help}
          </Txt>
        )}
      </View>
      <View style={styles.options}>
        {decision.options.map((option) => {
          const on = option.id === value;
          const isLive = live !== undefined && option.id === live;
          const pending = live !== undefined && on && !isLive;
          return (
            <Pressable
              key={option.id}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${option.label}. ${option.detail}. ${option.costPerHour ? formatCost(option.costPerHour) : 'No extra cost'}${isLive ? '. Running now' : pending ? '. Not deployed yet' : ''}`}
              onPress={() => onChange(option.id)}
              style={[styles.option, on && styles.optionOn]}>
              {(isLive || pending) && (
                <View style={[styles.tag, pending ? styles.tagPending : on ? styles.tagLiveOn : styles.tagLive]}>
                  <Txt variant="kicker" color={pending ? colors.ink : on ? colors.ink : colors.green} style={{ fontSize: 9.5 }}>
                    {pending ? 'NOT DEPLOYED' : 'LIVE'}
                  </Txt>
                </View>
              )}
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
  why: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', minHeight: 32 },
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
  tag: { alignSelf: 'flex-start', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, marginBottom: 2 },
  tagLive: { backgroundColor: colors.greenSoft },
  tagLiveOn: { backgroundColor: '#9FE0BC' },
  tagPending: { backgroundColor: colors.yellow },
});
