import { useEffect, useState } from 'react';
import { Animated, Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { AvatarView } from '@/avatar/avatar-view';
import { avatarPresets, type AvatarConfig } from '@/avatar/render';
import { colors, radii, space } from '@/theme/tokens';

import { Button } from './button';
import { Icon, type IconName } from './icon';
import { Sticker, type StickerName } from './sticker';
import { Txt } from './txt';

export function SectionHeader({
  title,
  action,
  onAction,
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Txt variant="h2" style={{ flexShrink: 1 }}>
        {title}
      </Txt>
      {action && onAction && (
        <Pressable accessibilityRole="button" onPress={onAction} hitSlop={10} style={styles.sectionAction}>
          <Txt variant="label" color={colors.muted}>
            {action}
          </Txt>
          <Icon name="chevronRight" size={14} color={colors.muted} strokeWidth={2.2} />
        </Pressable>
      )}
    </View>
  );
}

/** Rounded filter chip with an optional tinted icon bubble, as on the template's subject row. */
export function Chip({
  label,
  selected,
  onPress,
  icon,
  iconBg = colors.lilacSoft,
  iconColor = colors.violetDeep,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
  icon?: IconName;
  iconBg?: string;
  iconColor?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[
        styles.chip,
        { paddingLeft: icon ? 6 : 18, backgroundColor: selected ? colors.charcoal : colors.surface },
      ]}>
      {icon && (
        <View style={[styles.chipIcon, { backgroundColor: selected ? colors.slate : iconBg }]}>
          <Icon name={icon} size={16} color={selected ? colors.white : iconColor} strokeWidth={2} />
        </View>
      )}
      <Txt variant="label" color={selected ? colors.white : colors.ink}>
        {label}
      </Txt>
    </Pressable>
  );
}

/** Small icon + label used for course metadata. */
export function MetaPill({
  icon,
  label,
  color = colors.ink,
  bg = colors.surface,
}: {
  icon: IconName;
  label: string;
  color?: string;
  bg?: string;
}) {
  return (
    <View style={[styles.meta, { backgroundColor: bg }]}>
      <Icon name={icon} size={14} color={color} strokeWidth={2} />
      <Txt variant="small" color={color} style={{ fontSize: 12 }}>
        {label}
      </Txt>
    </View>
  );
}

/** The student's avatar; falls back to the default look when none is set. */
export function Avatar({ name, avatar, size = 54 }: { name: string; avatar?: AvatarConfig; size?: number }) {
  return <AvatarView config={avatar ?? avatarPresets[0]} size={size} label={`${name} avatar`} />;
}

export function EmptyState({
  icon,
  sticker,
  title,
  body,
  action,
  onAction,
}: {
  icon: IconName;
  sticker?: StickerName;
  title: string;
  body: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.empty}>
      {sticker ? (
        <Sticker name={sticker} width={96} />
      ) : (
        <View style={styles.emptyIcon}>
          <Icon name={icon} size={26} color={colors.violetDeep} />
        </View>
      )}
      <Txt variant="h3" align="center">
        {title}
      </Txt>
      <Txt variant="small" color={colors.muted} align="center" style={{ maxWidth: 260 }}>
        {body}
      </Txt>
      {action && onAction && (
        <Button label={action} onPress={onAction} variant="secondary" size="md" style={{ marginTop: space.sm }} />
      )}
    </View>
  );
}

/** Pulsing placeholder block for loading states. */
export function Skeleton({ style }: { style?: StyleProp<ViewStyle> }) {
  const pulse = useState(() => new Animated.Value(0.5))[0];
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 650, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.5, duration: 650, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return <Animated.View style={[{ backgroundColor: colors.surface, borderRadius: radii.lg, opacity: pulse }, style]} />;
}

export function LoadingBlocks() {
  return (
    <View style={{ paddingHorizontal: space.gutter, gap: space.md }} accessibilityLabel="Loading">
      <Skeleton style={{ height: 210, borderRadius: radii.xl }} />
      <Skeleton style={{ height: 22, width: '55%' }} />
      <Skeleton style={{ height: 76 }} />
      <Skeleton style={{ height: 76 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
  },
  sectionAction: { flexDirection: 'row', alignItems: 'center', gap: 2, minHeight: 32 },
  chip: {
    height: 46,
    paddingRight: 16,
    borderRadius: 23,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  chipIcon: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    height: 28,
    borderRadius: 14,
  },
  empty: { alignItems: 'center', paddingVertical: 36, paddingHorizontal: space.xl, gap: space.sm },
  emptyIcon: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.lilacSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.xs,
  },
});
