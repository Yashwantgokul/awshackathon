import { StatusBar } from 'expo-status-bar';
import type { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { DESKTOP_MAX, useDesktop } from '@/hooks/use-desktop';
import { colors, space, TAB_BAR_HEIGHT } from '@/theme/tokens';

type Props = {
  children: ReactNode;
  background?: string;
  statusBar?: 'light' | 'dark';
  /** Scrollable body (default) or a fixed layout. */
  scroll?: boolean;
  /** Reserve room for the bottom tab bar. */
  withTabBar?: boolean;
  /** Sticky footer, e.g. a primary call to action. */
  footer?: ReactNode;
  /** Skip the top safe-area inset, for screens with a full-bleed header. */
  edgeToEdge?: boolean;
  contentStyle?: StyleProp<ViewStyle>;
  /** Laptop only: keep the content in a centred column. Turn off for screens that draw their own. */
  constrain?: boolean;
  /** Laptop only: a narrower column, for reading screens. Also applies to fixed layouts. */
  columnMax?: number;
};

/** Safe-area aware page container shared by every screen. */
export function Screen({
  children,
  background = colors.canvas,
  statusBar = 'dark',
  scroll = true,
  withTabBar,
  footer,
  edgeToEdge,
  contentStyle,
  constrain = true,
  columnMax,
}: Props) {
  const insets = useSafeAreaInsets();
  const desktop = useDesktop();
  const top = edgeToEdge ? 0 : insets.top + space.sm;
  const bottomPad = withTabBar && !desktop
    ? TAB_BAR_HEIGHT + insets.bottom + space.xl
    : footer
      ? space.xl
      : Math.max(insets.bottom, space.lg) + space.lg;

  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[{ paddingTop: top, paddingBottom: bottomPad }, contentStyle]}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      {desktop && constrain ? <View style={[styles.column, columnMax ? { maxWidth: columnMax } : null]}>{children}</View> : children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, { paddingTop: top, paddingBottom: footer ? 0 : bottomPad }, contentStyle]}>
      {desktop && columnMax ? <View style={[styles.column, { flex: 1, maxWidth: columnMax }]}>{children}</View> : children}
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <StatusBar style={statusBar} />
      {body}
      {footer && (
        <View
          style={[
            styles.footer,
            { backgroundColor: background, paddingBottom: Math.max(insets.bottom, space.lg) },
          ]}>
          {desktop && constrain ? <View style={[styles.column, columnMax ? { maxWidth: columnMax } : null]}>{footer}</View> : footer}
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  column: { width: '100%', maxWidth: DESKTOP_MAX, alignSelf: 'center' },
  flex: { flex: 1 },
  footer: { paddingHorizontal: space.gutter, paddingTop: space.md, gap: space.sm },
});
