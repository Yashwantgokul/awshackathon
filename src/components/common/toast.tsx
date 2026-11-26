import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, space } from '@/theme/tokens';

import { Icon } from './icon';
import { Txt } from './txt';

/** Lightweight in-screen notice for things like "this lesson is locked". */
export function useToast() {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = useCallback((text: string) => {
    if (timer.current) clearTimeout(timer.current);
    setMessage(text);
    timer.current = setTimeout(() => setMessage(null), 2600);
  }, []);
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  return { message, show };
}

export function Toast({ message, offset = 0 }: { message: string | null; offset?: number }) {
  const insets = useSafeAreaInsets();
  const anim = useState(() => new Animated.Value(0))[0];
  const [text, setText] = useState(message);
  // Keep the last message visible while the toast fades out.
  if (message && message !== text) setText(message);

  useEffect(() => {
    Animated.timing(anim, { toValue: message ? 1 : 0, duration: 220, useNativeDriver: true }).start();
  }, [message, anim]);

  if (!text) return null;
  return (
    <Animated.View
      pointerEvents="none"
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        {
          top: insets.top + space.sm + offset,
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) }],
        },
      ]}>
      <Icon name="info" size={18} color={colors.orange} />
      <Txt variant="label" color={colors.white} style={{ flex: 1 }}>
        {text}
      </Txt>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    left: space.gutter,
    right: space.gutter,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 20,
    backgroundColor: colors.charcoal,
    zIndex: 20,
  },
});
