import { router, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { colors, space } from '@/theme/tokens';

import { CircleButton } from './button';
import { Txt } from './txt';

type Props = {
  title?: string;
  /** Where to go if there is no history (e.g. after a deep link or refresh). */
  fallback?: Href;
  right?: ReactNode;
  tint?: string;
  onBack?: () => void;
  icon?: 'chevronLeft' | 'close';
};

export function goBack(fallback: Href = '/home') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}

/** Back button + centred title, matching the template's outlined circle back control. */
export function ScreenHeader({
  title,
  fallback,
  right,
  tint = colors.ink,
  onBack,
  icon = 'chevronLeft',
}: Props) {
  return (
    <View style={styles.row}>
      <View style={styles.side}>
        <CircleButton
          icon={icon}
          label={icon === 'close' ? 'Close' : 'Back'}
          onPress={onBack ?? (() => goBack(fallback))}
          color={tint}
          size={46}
        />
      </View>
      {title ? (
        <Txt variant="title" color={tint} align="center" numberOfLines={1} style={styles.title}>
          {title}
        </Txt>
      ) : (
        <View style={styles.title} />
      )}
      <View style={styles.sideRight}>{right}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.gutter,
    minHeight: 52,
    gap: space.md,
  },
  side: { width: 46 },
  sideRight: { minWidth: 46, alignItems: 'flex-end' },
  title: { flex: 1 },
});
