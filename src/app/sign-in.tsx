import Constants, { ExecutionEnvironment } from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Sparkles } from '@/components/common/brand';
import { GoogleButton } from '@/components/common/google-button';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { useAuth } from '@/auth/auth-provider';
import { useAppStore } from '@/state/app-store';
import { useCloudSync } from '@/state/cloud-sync';
import { colors, radii } from '@/theme/tokens';

/** Expo Go signs in with its own exp:// address, which Cognito does not allow. The app and the web build are fine. */
const IN_EXPO_GO = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

const GREETING = "Hi! I'm Byte. Let's learn real systems by running them.";

/** Welcome: Byte says hi, then one clear choice. Signing in is how progress follows the student between devices. */
export default function SignInScreen() {
  const { width, height } = useWindowDimensions();
  const { status, user, signIn } = useAuth();
  const { state, actions } = useAppStore();
  const { pull } = useCloudSync();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [typed, setTyped] = useState(state.settings.reduceMotion ? GREETING.length : 0);
  const [rise] = useState(() => new Animated.Value(state.settings.reduceMotion ? 1 : 0));
  const handled = useRef(false);

  // Byte hops up, then the bubble types out the greeting.
  useEffect(() => {
    if (state.settings.reduceMotion) return;
    Animated.timing(rise, { toValue: 1, duration: 650, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true }).start();
  }, [rise, state.settings.reduceMotion]);
  useEffect(() => {
    if (typed >= GREETING.length) return;
    const t = setTimeout(() => setTyped((n) => Math.min(GREETING.length, n + 2)), typed === 0 ? 700 : 30);
    return () => clearTimeout(t);
  }, [typed]);

  // Once Google sign-in succeeds, load saved progress and continue into the app.
  useEffect(() => {
    if (status !== 'signedIn' || handled.current) return;
    handled.current = true;
    (async () => {
      const result = await pull();
      if (result.loaded && !result.onboarded && user?.name) actions.updateProfile({ name: user.name });
      router.replace(result.onboarded ? '/home' : '/onboarding');
    })();
    // Runs once per successful sign-in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const onGoogle = async () => {
    setBusy(true);
    setError(null);
    const message = await signIn();
    // On success the effect above takes over; keep the spinner until it navigates.
    if (message) {
      setError(message);
      setBusy(false);
    } else if (Platform.OS !== 'web' && status !== 'signedIn') {
      // Cancelled or dismissed. On web the page is already redirecting to Google, so the
      // button stays busy: a second tap would start a second sign-in and invalidate the first.
      setBusy(false);
    }
  };

  const size = Math.min(width * 0.6, 250);
  const translateY = rise.interpolate({ inputRange: [0, 1], outputRange: [60, 0] });

  return (
    <Screen
      scroll={false}
      background={colors.violet}
      statusBar="light"
      footer={
        <View style={{ gap: 12 }}>
          {error && (
            <Txt variant="small" color={colors.white} align="center" accessibilityRole="alert">
              {error}
            </Txt>
          )}
          {IN_EXPO_GO && (
            <Txt variant="small" color={colors.white} align="center">
              Google sign-in does not work inside Expo Go. Use the installed app or the web version.
            </Txt>
          )}
          <GoogleButton loading={busy} onPress={() => void onGoogle()} />
          <Txt variant="small" color="#D9D7F7" align="center">
            Your progress is saved to your account, so it follows you to any phone or laptop.
          </Txt>
        </View>
      }>
      <Sparkles width={width} height={height * 0.7} />
      <View style={styles.center}>
        <Txt variant="display" color={colors.white} align="center" style={{ fontSize: 34, lineHeight: 40 }}>
          Welcome to Uptime
        </Txt>
        <Animated.View style={[styles.bubble, { opacity: rise }]} accessibilityLabel={GREETING}>
          <Txt variant="h3" style={{ fontSize: 18, lineHeight: 24 }}>
            {GREETING.slice(0, typed)}
            <Txt variant="h3" style={{ fontSize: 18, lineHeight: 24, color: 'transparent' }}>
              {GREETING.slice(typed)}
            </Txt>
          </Txt>
          <View style={styles.tail} />
        </Animated.View>
        <Animated.View style={{ transform: [{ translateY }], opacity: rise }}>
          <Byte size={size} pose="wave" mood="excited" talking={typed < GREETING.length} />
        </Animated.View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, paddingHorizontal: 24 },
  bubble: { alignSelf: 'stretch', padding: 16, borderRadius: radii.xl, backgroundColor: colors.white },
  tail: {
    position: 'absolute',
    bottom: -8,
    left: '50%',
    marginLeft: -9,
    width: 18,
    height: 18,
    backgroundColor: colors.white,
    transform: [{ rotate: '45deg' }],
  },
});
