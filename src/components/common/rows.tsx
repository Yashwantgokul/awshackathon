import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Switch, View } from 'react-native';

import { colors, radii } from '@/theme/tokens';

import { Icon, type IconName } from './icon';
import { Txt } from './txt';

// react-native-web tints the active thumb teal unless told otherwise.
const webSwitchColors = Platform.OS === 'web' ? ({ activeThumbColor: colors.white } as object) : {};

export function RowGroup({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      {title && (
        <Txt variant="kicker" color={colors.muted} style={{ paddingHorizontal: 4 }}>
          {title.toUpperCase()}
        </Txt>
      )}
      <View style={styles.group}>{children}</View>
    </View>
  );
}

type RowProps = {
  icon: IconName;
  label: string;
  detail?: string;
  value?: string;
  tint?: string;
  bubble?: string;
  onPress?: () => void;
  right?: ReactNode;
  danger?: boolean;
};

export function Row({ icon, label, detail, value, tint = colors.ink, bubble = colors.surface, onPress, right, danger }: RowProps) {
  const content = (
    <>
      <View style={[styles.icon, { backgroundColor: danger ? colors.redSoft : bubble }]}>
        <Icon name={icon} size={18} color={danger ? colors.red : tint} />
      </View>
      <View style={{ flex: 1 }}>
        <Txt variant="bodyStrong" color={danger ? colors.red : colors.ink}>
          {label}
        </Txt>
        {detail && (
          <Txt variant="small" color={colors.muted}>
            {detail}
          </Txt>
        )}
      </View>
      {value && (
        <Txt variant="small" color={colors.muted}>
          {value}
        </Txt>
      )}
      {right ?? (onPress && <Icon name="chevronRight" size={16} color={colors.subtle} strokeWidth={2.2} />)}
    </>
  );
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.surface }]}>
      {content}
    </Pressable>
  );
}

export function ToggleRow({
  icon,
  label,
  detail,
  value,
  onChange,
  bubble,
  tint,
}: {
  icon: IconName;
  label: string;
  detail?: string;
  value: boolean;
  onChange: (v: boolean) => void;
  bubble?: string;
  tint?: string;
}) {
  return (
    <Row
      icon={icon}
      label={label}
      detail={detail}
      bubble={bubble}
      tint={tint}
      right={
        <Switch
          value={value}
          onValueChange={onChange}
          accessibilityLabel={label}
          trackColor={{ false: colors.surfaceAlt, true: colors.orange }}
          thumbColor={colors.white}
          ios_backgroundColor={colors.surfaceAlt}
          {...webSwitchColors}
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  group: { borderRadius: radii.lg, borderWidth: 1.5, borderColor: colors.surface, overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 12, minHeight: 60 },
  icon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
