import { ActivityIndicator, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, radii } from '@/theme/tokens';

import { Icon, type IconName } from './icon';
import { Txt } from './txt';

type Variant = 'primary' | 'secondary' | 'light' | 'accent' | 'outline';

const palette: Record<Variant, { bg: string; fg: string; border?: string }> = {
  primary: { bg: colors.charcoal, fg: colors.white },
  secondary: { bg: colors.surface, fg: colors.ink },
  light: { bg: colors.white, fg: colors.ink },
  accent: { bg: colors.orange, fg: colors.ink },
  outline: { bg: 'transparent', fg: colors.ink, border: colors.ink },
};

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: IconName;
  iconRight?: IconName;
  disabled?: boolean;
  loading?: boolean;
  size?: 'md' | 'lg';
  style?: StyleProp<ViewStyle>;
  accessibilityHint?: string;
};

/** Pill button matching the template's 50px rounded chips. */
export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  iconRight,
  disabled,
  loading,
  size = 'lg',
  style,
  accessibilityHint,
}: Props) {
  const p = palette[variant];
  const height = size === 'lg' ? 56 : 46;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!disabled, busy: !!loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        {
          height,
          borderRadius: radii.pill,
          backgroundColor: p.bg,
          borderWidth: p.border ? 1.5 : 0,
          borderColor: p.border,
          opacity: disabled ? 0.45 : 1,
          transform: [{ scale: pressed ? 0.98 : 1 }],
        },
        style,
      ]}>
      {loading ? (
        <ActivityIndicator color={p.fg} />
      ) : (
        <View style={styles.row}>
          {icon && <Icon name={icon} size={18} color={p.fg} />}
          <Txt variant="label" color={p.fg} style={{ fontSize: size === 'lg' ? 15 : 13.5 }}>
            {label}
          </Txt>
          {iconRight && <Icon name={iconRight} size={18} color={p.fg} />}
        </View>
      )}
    </Pressable>
  );
}

type CircleProps = {
  icon: IconName;
  label: string;
  onPress: () => void;
  variant?: 'outline' | 'dark' | 'light' | 'soft';
  size?: number;
  color?: string;
  dot?: boolean;
};

/** Round icon button, as used for back, notifications and card actions. */
export function CircleButton({ icon, label, onPress, variant = 'outline', size = 48, color, dot }: CircleProps) {
  const look = {
    outline: { bg: 'transparent', border: colors.hairline, fg: colors.ink },
    dark: { bg: colors.charcoal, border: colors.charcoal, fg: colors.white },
    light: { bg: colors.white, border: colors.white, fg: colors.ink },
    soft: { bg: 'rgba(255,255,255,0.22)', border: 'transparent', fg: colors.white },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={6}
      onPress={onPress}
      style={({ pressed }) => [
        styles.circle,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: look.bg,
          borderColor: look.border,
          opacity: pressed ? 0.7 : 1,
        },
      ]}>
      <Icon name={icon} size={Math.round(size * 0.4)} color={color ?? look.fg} />
      {dot && <View style={styles.dot} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  circle: { alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  dot: {
    position: 'absolute',
    top: 3,
    right: 4,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.alert,
  },
});
