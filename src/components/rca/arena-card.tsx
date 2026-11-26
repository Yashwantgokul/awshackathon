import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { RankCrest } from '@/components/game/game-icon';
import { rcaTierFor } from '@/data/rca-tiers';
import { useAppStore } from '@/state/app-store';
import { colors, radii } from '@/theme/tokens';

/** Home screen entry point for competitive RCA rounds. */
export function RcaArenaCard() {
  const { state } = useAppStore();
  const tier = rcaTierFor(state.rca.rating);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`RCA Arena. ${tier.name}, rating ${state.rca.rating}`}
      onPress={() => router.push('/rca')}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
      <RankCrest rank={tier.name} size={52} />
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="kicker" color={colors.orangeSoft}>
          COMPETITIVE RCA
        </Txt>
        <Txt variant="h3" color={colors.white}>
          Solve live incidents
        </Txt>
        <Txt variant="small" color={colors.subtle}>
          {tier.name} · {state.rca.rating} rating
        </Txt>
      </View>
      <View style={styles.go}>
        <Icon name="arrowRight" size={18} color={colors.ink} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radii.xl, backgroundColor: colors.charcoal },
  go: { width: 40, height: 40, borderRadius: 20, backgroundColor: colors.orange, alignItems: 'center', justifyContent: 'center' },
});
