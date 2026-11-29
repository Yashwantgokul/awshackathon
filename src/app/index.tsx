import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Logo, Sparkles } from '@/components/common/brand';
import { Txt } from '@/components/common/txt';
import { useAuth } from '@/auth/auth-provider';
import { useAppStore } from '@/state/app-store';
import { useCloudSync } from '@/state/cloud-sync';
import { colors } from '@/theme/tokens';

/** Branded splash: mark, name, tagline and a calm three-dot loader. */
export default function SplashScreen() {
  const { state, hydrated } = useAppStore();
  const { status } = useAuth();
  const { pull } = useCloudSync();
  const routed = useRef(false);
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const enter = useState(() => new Animated.Value(0))[0];
  const dots = useState(() => [0, 1, 2].map(() => new Animated.Value(0.3)))[0];

  useEffect(() => {
    Animated.timing(enter, {
      toValue: 1,
      duration: 700,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    const loops = dots.map((d, i) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(i * 160),
          Animated.timing(d, { toValue: 1, duration: 380, useNativeDriver: true }),
          Animated.timing(d, { toValue: 0.3, duration: 380, useNativeDriver: true }),
          Animated.delay((2 - i) * 160),
        ]),
      ),
    );
    loops.forEach((l) => l.start());
    return () => loops.forEach((l) => l.stop());
  }, [enter, dots]);

  // Once the saved session has been read, load cloud progress (if signed in) and route.
  useEffect(() => {
    // Wait for the saved session and for progress saved on this device.
    if (status === 'loading' || !hydrated || routed.current) return;
    routed.current = true;
    const minimumSplash = new Promise<void>((resolve) => setTimeout(resolve, 2100));
    (async () => {
      if (status === 'signedOut' || status === 'guest') {
        await minimumSplash;
        router.replace('/sign-in');
        return;
      }
      // Don't hold the splash for more than a few seconds if the network is slow.
      const loaded =
        status === 'signedIn'
          ? await Promise.race([pull(), new Promise<null>((resolve) => setTimeout(() => resolve(null), 6000))])
          : null;
      await minimumSplash;
      router.replace((loaded?.onboarded ?? state.onboarded) ? '/home' : '/onboarding');
    })();
    // Navigate once, based on the state at launch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status, hydrated]);

  const rise = enter.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Sparkles width={width} height={height * 0.7} />
      <Animated.View style={[styles.center, { opacity: enter, transform: [{ translateY: rise }] }]}>
        <View style={styles.mark}>
          <Logo size={84} />
        </View>
        <Txt variant="display" color={colors.white} style={{ fontSize: 38, lineHeight: 44 }}>
          Uptime
        </Txt>
        <Txt variant="body" color="#EFEEFF" align="center">
          Your first computer, in your pocket.
        </Txt>
      </Animated.View>
      <View style={[styles.footer, { paddingBottom: insets.bottom + 36 }]}>
        <View style={styles.dots}>
          {dots.map((d, i) => (
            <Animated.View key={i} style={[styles.dot, { opacity: d }]} />
          ))}
        </View>
        <Txt variant="small" color="#D9D7F7">
          Setting up your classroom
        </Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.violet },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 32 },
  mark: {
    width: 128,
    height: 128,
    borderRadius: 40,
    backgroundColor: colors.violetDeep,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
    transform: [{ rotate: '-4deg' }],
  },
  footer: { alignItems: 'center', gap: 12 },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.white },
});
