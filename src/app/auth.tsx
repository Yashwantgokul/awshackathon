import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { Txt } from '@/components/common/txt';
import { useAuth } from '@/auth/auth-provider';
import { colors, space } from '@/theme/tokens';

/**
 * Web only: Cognito redirects here after Google sign-in with `?code=...&state=...`.
 * Exchanges the code for tokens, then hands off to the sign-in screen, which loads
 * saved progress and continues into the app.
 */
export default function AuthRedirect() {
  const params = useLocalSearchParams<{
    code?: string;
    state?: string;
    error?: string;
    error_description?: string;
  }>();
  const { completeRedirect } = useAuth();
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // The code is single-use: never run the exchange twice.
    if (started.current) return;
    started.current = true;
    (async () => {
      if (params.error) {
        setError(params.error_description ?? params.error);
        return;
      }
      const message = await completeRedirect(params.code, params.state);
      if (message) setError(message);
      else router.replace('/sign-in');
    })();
    // Runs once for this redirect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <View style={styles.root}>
      {error ? (
        <>
          <Txt variant="h2" align="center">
            Sign-in did not finish
          </Txt>
          <Txt variant="body" color={colors.muted} align="center">
            {error}
          </Txt>
          <Button label="Back to sign in" onPress={() => router.replace('/sign-in')} />
        </>
      ) : (
        <>
          <ActivityIndicator size="large" color={colors.violet} />
          <Txt variant="body" color={colors.muted}>
            Signing you in…
          </Txt>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, padding: space.xl, backgroundColor: colors.canvas },
});
