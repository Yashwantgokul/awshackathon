import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Button } from '@/components/common/button';
import { Txt } from '@/components/common/txt';
import { Byte } from '@/components/companion/byte';
import { systemDesignScenarios } from '@/data/design-scenarios';
import { useAppStore } from '@/state/app-store';
import { colors, radii } from '@/theme/tokens';

/**
 * The one card that sells the app: run a real system, break it, fix it. It is the only dark,
 * high-contrast block on Home and Labs, so the eye lands on it first.
 */
export function DesignLabCard() {
  const { state } = useAppStore();
  const live = systemDesignScenarios.filter((s) => s.status === 'live');
  const passed = live.filter((s) => state.design.passed?.[s.id]).length;

  return (
    <View style={styles.card}>
      <View style={styles.copy}>
        <Txt variant="kicker" color={colors.orange}>
          SYSTEM DESIGN LAB
        </Txt>
        <Txt variant="h2" color={colors.white}>
          Run it. Break it. Fix it live.
        </Txt>
        <Txt variant="small" color="#D8D7DE">
          Deploy a real site, send a crowd at it, and fix what breaks.
        </Txt>
        <Txt variant="label" color={colors.yellow}>
          {live.length} live scenarios · {passed} passed
        </Txt>
      </View>
      <View style={styles.byte} pointerEvents="none">
        <Byte size={96} pose="point" mood="excited" />
      </View>
      <Button label={passed > 0 ? 'Keep playing' : 'Start the lab'} iconRight="arrowRight" variant="accent" onPress={() => router.push('/design')} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, borderRadius: radii.xl, backgroundColor: colors.charcoal, gap: 16, overflow: 'hidden' },
  copy: { gap: 6, paddingRight: 96 },
  byte: { position: 'absolute', right: 6, top: 10 },
});
