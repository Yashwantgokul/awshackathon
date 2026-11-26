import { router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { ProgressBar } from '@/components/common/progress';
import { Txt } from '@/components/common/txt';
import { useResource } from '@/hooks/use-resource';
import { huntService } from '@/services';
import { useAppStore } from '@/state/app-store';
import { colors, radii } from '@/theme/tokens';

/** Home screen entry point for Kurinji Key Hunt. */
export function HuntCard() {
  const { state } = useAppStore();
  const { data: levels } = useResource(() => huntService.listLevels(), []);
  const total = levels?.length ?? 0;
  const cleared = Object.keys(state.hunt.cleared).length;
  const label = state.language === 'ta' ? 'குறிஞ்சி சாவி வேட்டை' : 'Kurinji Key Hunt';
  const body = state.language === 'ta' ? 'லினக்ஸ் கட்டளைகளால் அறைகளைத் திறக்கவும்' : 'Unlock rooms with Linux commands';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${cleared} of ${total} rooms cleared`}
      onPress={() => router.push('/hunt')}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.9 }]}>
      <View style={styles.icon}>
        <Icon name="terminal" size={25} color={colors.indigoInk} />
      </View>
      <View style={{ flex: 1, gap: 3 }}>
        <Txt variant="kicker" color={colors.indigoInk}>
          LINUX WARGAME
        </Txt>
        <Txt variant="h3" color={colors.indigoInk} numberOfLines={1}>
          {label}
        </Txt>
        <Txt variant="small" color={colors.indigoInk} numberOfLines={1}>
          {body}
        </Txt>
        <View style={styles.progress}>
          <View style={{ flex: 1 }}>
            <ProgressBar ratio={total ? cleared / total : 0} color={colors.indigoInk} track="rgba(45,42,110,0.18)" height={5} />
          </View>
          <Txt variant="label" color={colors.indigoInk} style={{ fontSize: 11.5 }}>
            {cleared}/{total}
          </Txt>
        </View>
      </View>
      <Icon name="chevronRight" size={18} color={colors.indigoInk} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: radii.xl, backgroundColor: colors.lilac },
  icon: { width: 52, height: 52, borderRadius: 18, backgroundColor: colors.lilacSoft, alignItems: 'center', justifyContent: 'center' },
  progress: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 },
});
