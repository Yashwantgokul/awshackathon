import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { DesktopFrame } from '@/components/virtual-lab/desktop-frame';
import { labSessionService } from '@/services';
import { colors, space } from '@/theme/tokens';
import type { DesktopConnection } from '@/types/lab';
import { desktopLayout, type DesktopState } from '@/utils/desktop';

/** The student's real Linux desktop. It starts the first time this tab opens. */
export function DesktopView({ active }: { active: boolean }) {
  const [connection, setConnection] = useState<DesktopConnection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [size, setSize] = useState<{ width: number; height: number } | null>(null);

  useEffect(() => {
    if (!active || connection || error) return;
    let current = true;
    labSessionService
      .openDesktop()
      .then((opened) => {
        if (!current) return;
        if (opened) setConnection(opened);
        else setError('This lab does not have a desktop.');
      })
      .catch((e: Error) => {
        if (current) setError(e.message);
      });
    return () => {
      current = false;
    };
  }, [active, connection, error, attempt]);

  const onState = useCallback((state: DesktopState) => {
    if (state !== 'disconnected') return;
    setConnection(null);
    setError('Your desktop disconnected.');
  }, []);

  const retry = () => {
    setError(null);
    setAttempt((n) => n + 1);
  };

  return (
    <View
      style={styles.root}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        if (width > 0 && height > 0) setSize({ width, height });
      }}>
      {connection && size ? (
        <DesktopFrame key={attempt} connection={connection} layout={desktopLayout(size.width, size.height)} active={active} onState={onState} />
      ) : error ? (
        <View style={styles.center}>
          <Icon name="wifi" size={30} color={colors.alert} />
          <Txt variant="bodyStrong" color={colors.white} align="center">
            {error}
          </Txt>
          <Button label="Try again" icon="refresh" variant="accent" size="md" onPress={retry} />
        </View>
      ) : (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.orange} />
          <Txt variant="bodyStrong" color={colors.white} align="center">
            Starting your desktop
          </Txt>
          <Txt variant="small" color={colors.subtle} align="center">
            This usually takes a few seconds.
          </Txt>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden', backgroundColor: colors.night },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.md, padding: space.xl },
});
