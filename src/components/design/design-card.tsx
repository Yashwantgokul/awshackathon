import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { systemDesignScenarios } from '@/data/design-scenarios';
import { useAppStore } from '@/state/app-store';
import { colors, radii } from '@/theme/tokens';

/** Home screen entry point for the System Design Lab. */
export function DesignCard() {
  const { state } = useAppStore();
  const live = systemDesignScenarios.filter((s) => s.status === 'live');
  const passed = live.filter((s) => state.design.passed?.[s.id]).length;
  const total = live.length;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`System Design Lab. ${passed} of ${total} scenarios passed`}
      onPress={() => router.push('/design')}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
      <View style={styles.icon}>
        <Icon name="layers" size={25} color={colors.ink} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Txt variant="kicker" color="#5B4614">
          LIVE SYSTEMS
        </Txt>
        <Txt variant="h3" numberOfLines={1}>
          System Design Lab
        </Txt>
        <Txt variant="small" color="#5B4614" numberOfLines={1}>
          Run a real site, fix it live · {passed}/{total}
        </Txt>
      </View>
      <Icon name="chevronRight" size={18} color={colors.ink} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radii.xl, backgroundColor: colors.yellow },
  icon: { width: 52, height: 52, borderRadius: 18, backgroundColor: colors.yellowSoft, alignItems: 'center', justifyContent: 'center' },
});
