import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useCodeT } from '@/i18n/code-strings';
import { colors, radii, space } from '@/theme/tokens';
import type { ConsoleEntry, ConsoleLevel } from '@/types/web-lab';

const tint: Record<ConsoleLevel, string> = { log: colors.surface, info: colors.lilacLine, warn: colors.yellow, error: colors.alert };

type Props = {
  entries: ConsoleEntry[];
  onClear: () => void;
  onClose: () => void;
};

export function ConsoleDrawer({ entries, onClear, onClose }: Props) {
  const t = useCodeT();
  return (
    <View style={styles.root} accessibilityLabel={t('console')}>
      <View style={styles.head}>
        <Txt variant="title" color={colors.white} style={{ flex: 1 }}>{t('console')}</Txt>
        <Pressable accessibilityRole="button" onPress={onClear} style={styles.action}>
          <Txt variant="label" color={colors.subtle}>{t('clear')}</Txt>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={t('close')} onPress={onClose} style={styles.action}>
          <Icon name="close" size={18} color={colors.white} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {entries.length === 0 && <Txt variant="small" color={colors.subtle}>{t('consoleEmpty')}</Txt>}
        {entries.map((entry) => (
          <View key={entry.id} style={styles.entry}>
            <Txt variant="mono" color={tint[entry.level]} selectable>{entry.text}</Txt>
            {entry.friendly && <Txt variant="small" color={colors.white}>{entry.friendly}</Txt>}
            {entry.line !== undefined && (
              <Txt variant="small" color={colors.subtle}>{`${entry.file ?? ''} · ${t('line')} ${entry.line}`}</Txt>
            )}
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '46%', zIndex: 5, borderTopLeftRadius: radii.lg, borderTopRightRadius: radii.lg, backgroundColor: colors.night },
  head: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: space.lg, paddingRight: 6, height: 46 },
  action: { minWidth: 44, height: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  list: { gap: 10, paddingHorizontal: space.lg, paddingBottom: space.xl },
  entry: { gap: 2 },
});
