import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { Byte } from '@/components/companion/byte';
import { Icon } from '@/components/common/icon';
import { Txt } from '@/components/common/txt';
import { useCodeT, type CodeStringKey } from '@/i18n/code-strings';
import { colors, radii, space } from '@/theme/tokens';
import type { ConsoleEntry, ConsoleLevel } from '@/types/web-lab';

const look: Record<ConsoleLevel, { label: CodeStringKey; text: string; chip: string; chipText: string }> = {
  error: { label: 'levelError', text: colors.alert, chip: colors.redSoft, chipText: colors.red },
  warn: { label: 'levelWarn', text: colors.yellow, chip: colors.yellowSoft, chipText: '#8A6A12' },
  info: { label: 'levelLog', text: colors.lilacLine, chip: colors.lilacSoft, chipText: colors.violetDeep },
  log: { label: 'levelLog', text: colors.surface, chip: colors.surface, chipText: colors.muted },
};

type Props = {
  entries: ConsoleEntry[];
  onClear: () => void;
  onClose: () => void;
};

/** Messages from the student's page, with plain-language labels so errors read as to-dos, not jargon. */
export function ConsoleDrawer({ entries, onClear, onClose }: Props) {
  const t = useCodeT();
  const errors = entries.filter((e) => e.level === 'error').length;
  return (
    <View style={styles.root} accessibilityLabel={t('console')}>
      <View style={styles.grabber} />
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Txt variant="title" color={colors.white}>{t('console')}</Txt>
          <Txt variant="small" color={colors.subtle} numberOfLines={2} style={{ fontSize: 11.5 }}>{t('consoleHelp')}</Txt>
        </View>
        {entries.length > 0 && (
          <Pressable accessibilityRole="button" onPress={onClear} style={styles.action}>
            <Txt variant="label" color={colors.subtle}>{t('clear')}</Txt>
          </Pressable>
        )}
        <Pressable accessibilityRole="button" accessibilityLabel={t('close')} onPress={onClose} style={styles.closeBtn}>
          <Icon name="close" size={18} color={colors.white} />
        </Pressable>
      </View>
      <ScrollView contentContainerStyle={styles.list}>
        {entries.length === 0 && (
          <View style={styles.empty}>
            <Byte size={84} pose="idle" mood="happy" />
            <Txt variant="small" color={colors.subtle} align="center">{errors === 0 ? t('consoleClean') : t('consoleEmpty')}</Txt>
          </View>
        )}
        {entries.map((entry) => {
          const l = look[entry.level];
          return (
            <View key={entry.id} style={styles.entry}>
              <View style={[styles.chip, { backgroundColor: l.chip }]}>
                <Txt variant="small" color={l.chipText} style={styles.chipText}>{t(l.label)}</Txt>
              </View>
              <View style={{ flex: 1, gap: 3 }}>
                {entry.friendly ? (
                  <>
                    <Txt variant="small" color={colors.white} style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}>{entry.friendly}</Txt>
                    <Txt variant="mono" color={colors.subtle} selectable style={{ fontSize: 11.5 }}>{entry.text}</Txt>
                  </>
                ) : (
                  <Txt variant="mono" color={l.text} selectable>{entry.text}</Txt>
                )}
                {entry.line !== undefined && (
                  <Txt variant="small" color={colors.subtle} style={{ fontSize: 11.5 }}>{`${entry.file ?? ''} · ${t('line')} ${entry.line}`}</Txt>
                )}
              </View>
            </View>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '52%', zIndex: 5, borderTopLeftRadius: 24, borderTopRightRadius: 24, backgroundColor: colors.charcoal, shadowColor: colors.night, shadowOpacity: 0.5, shadowRadius: 20, shadowOffset: { width: 0, height: -6 }, elevation: 12 },
  grabber: { alignSelf: 'center', width: 36, height: 4, borderRadius: 2, backgroundColor: colors.slate, marginTop: 8 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingLeft: space.lg, paddingRight: 6, paddingTop: 6, paddingBottom: 8 },
  action: { minWidth: 44, height: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  closeBtn: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.graphite },
  list: { gap: 8, paddingHorizontal: space.lg, paddingBottom: space.xl, flexGrow: 1 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: space.lg },
  entry: { flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 10, borderRadius: radii.md, backgroundColor: colors.graphite },
  chip: { paddingHorizontal: 8, height: 22, borderRadius: 11, justifyContent: 'center' },
  chipText: { fontSize: 10.5, fontFamily: 'PlusJakartaSans_700Bold' },
});
