import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Logo, Sparkles } from '@/components/common/brand';
import { Button } from '@/components/common/button';
import { Screen } from '@/components/common/screen';
import { Txt } from '@/components/common/txt';
import { useAuth } from '@/auth/auth-provider';
import { useAppStore } from '@/state/app-store';
import { useCloudSync } from '@/state/cloud-sync';
import { colors, space } from '@/theme/tokens';

export default function SignInScreen() {
  const { width, height } = useWindowDimensions();
  const { status, user, signIn, continueAsGuest } = useAuth();
  const { state, actions } = useAppStore();
  const { pull } = useCloudSync();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handled = useRef(false);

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

  const onGuest = async () => {
    await continueAsGuest();
    router.replace(state.onboarded ? '/home' : '/onboarding');
  };

  return (
    <Screen
      scroll={false}
      background={colors.violet}
      statusBar="light"
      footer={
        <>
          {error && (
            <Txt variant="small" color={colors.white} align="center" accessibilityRole="alert">
              {error}
            </Txt>
          )}
          <Button label="Continue with Google" variant="light" loading={busy} onPress={onGoogle} />
          <Pressable accessibilityRole="button" onPress={onGuest} hitSlop={12} style={styles.guest} disabled={busy}>
            <Txt variant="label" color="#EFEEFF">
              Continue without an account
            </Txt>
          </Pressable>
          <Txt variant="small" color="#D9D7F7" align="center">
            Sign in to keep your progress when you change phones. Without an account it stays on this device.
          </Txt>
        </>
      }>
      <Sparkles width={width} height={height * 0.7} />
      <View style={styles.center}>
        <View style={styles.mark}>
          <Logo size={84} />
        </View>
        <Txt variant="display" color={colors.white} style={{ fontSize: 34, lineHeight: 40 }}>
          Welcome to EduCloud
        </Txt>
        <Txt variant="body" color="#EFEEFF" align="center">
          Your first computer, in your pocket.
        </Txt>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  guest: { height: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.md },
});
